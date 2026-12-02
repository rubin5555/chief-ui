import { useCallback, useEffect, useRef, useState } from 'react';
import { gql, useApolloClient, type ApolloCache, type DocumentNode, type Reference } from '@apollo/client';
import { insertAfter, type Move } from './core';
import { createMoveQueue } from './queue';

/** Where each level lives in the normalized cache. */
export type ListsConfig = Record<string, { parentType: string; field: string; typename: string }>;

export type SaveStatus =
  | { kind: 'idle' }
  | { kind: 'saving'; pending: number }
  | { kind: 'saved' }
  | { kind: 'failed'; message: string };

/** Optional hook for logging/analytics. The service works the same without it. */
export type ReorderEvent =
  | { type: 'moved'; move: Move }
  | { type: 'sent'; move: Move; expectedVersion?: number }
  | { type: 'saved'; move: Move }
  | { type: 'failed'; moves: Move[]; code: string }
  | { type: 'failed-during-drag' }
  | { type: 'drop-cancelled' };

const ERROR_TEXT: Record<string, string> = {
  INVALID_MOVE: 'השרת דחה את ההזזה. הסדר הוחזר.',
  NOT_FOUND: 'הפריט כבר לא קיים. הרשימה עודכנה.',
  FORBIDDEN: 'אין לך הרשאה לשנות את הסדר כאן. הסדר הוחזר.',
  CONFLICT: 'הסדר עודכן על ידי משתמש אחר. הרשימה עודכנה.',
  NETWORK: 'לא הצלחנו לשמור את הסדר. הסדר הוחזר.',
};
const errorCode = (err: any): string => err?.graphQLErrors?.[0]?.extensions?.code ?? 'NETWORK';

/** Move one item between list fields inside whatever cache layer it runs in. */
function cacheMove(cache: ApolloCache<unknown>, move: Move, lists: ListsConfig) {
  const cfg = lists[move.type];
  const parent = (id: string) => cache.identify({ __typename: cfg.parentType, id });
  cache.modify({
    id: parent(move.fromParentId),
    fields: { [cfg.field]: (refs: readonly Reference[], { readField }) => refs.filter(r => readField('id', r) !== move.itemId) },
  });
  cache.modify({
    id: parent(move.toParentId),
    fields: {
      [cfg.field]: (refs: readonly Reference[], { readField, toReference }) =>
        insertAfter(refs.map(r => readField('id', r) as string), move.itemId, move.afterId)
          .map(id => toReference({ __typename: cfg.typename, id }) as Reference),
    },
  });
}

const versionFragments = new Map<string, DocumentNode>();
const versionFragment = (type: string) => {
  if (!versionFragments.has(type)) versionFragments.set(type, gql(`fragment Version_${type} on ${type} { version }`));
  return versionFragments.get(type)!;
};

/** Optimistic, queued, rollback-on-failure reordering on top of Apollo. */
export function useApolloReorder(opts: {
  /** The move mutation. Its variables must be { input: { nodeId, toParentId, afterId, expectedVersion } }. */
  mutation: DocumentNode;
  lists: ListsConfig;
  versionCheck?: boolean;
  onEvent?: (e: ReorderEvent) => void;
}) {
  const client = useApolloClient();
  const optsRef = useRef({ ...opts, client });
  optsRef.current = { ...opts, client };
  const emit = (e: ReorderEvent) => optsRef.current.onEvent?.(e);

  const [status, setStatusState] = useState<SaveStatus>({ kind: 'idle' });
  const statusRef = useRef(status);
  const timer = useRef<number>();
  const setStatus = (s: SaveStatus) => {
    window.clearTimeout(timer.current);
    statusRef.current = s;
    setStatusState(s);
    if (s.kind === 'saved') timer.current = window.setTimeout(() => setStatus({ kind: 'idle' }), 2500);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const dragging = useRef(false);
  const deferred = useRef<{ moves: Move[]; error: unknown } | null>(null);

  // Remove the failed move's layer and everything queued after it, then reload from the server.
  const rollback = (moves: Move[], error: unknown) => {
    const { client } = optsRef.current;
    moves.forEach(m => client.cache.removeOptimistic(m.id));
    void client.refetchQueries({ include: 'active' });
    const code = errorCode(error);
    emit({ type: 'failed', moves, code });
    setStatus({ kind: 'failed', message: ERROR_TEXT[code] ?? ERROR_TEXT.NETWORK });
  };

  const queue = useRef<ReturnType<typeof createMoveQueue>>();
  queue.current ??= createMoveQueue({
    send: async move => {
      const { client, lists, versionCheck, mutation } = optsRef.current;
      const cfg = lists[move.type];
      // Read the version from the confirmed cache at send time, so a queued move sees its predecessor's version.
      const expectedVersion = versionCheck
        ? client.cache.readFragment<{ version: number }>({ id: client.cache.identify({ __typename: cfg.parentType, id: move.toParentId }), fragment: versionFragment(cfg.parentType) }, false)?.version
        : undefined;
      emit({ type: 'sent', move, expectedVersion });
      await client.mutate({ mutation, variables: { input: { nodeId: move.itemId, toParentId: move.toParentId, afterId: move.afterId, expectedVersion } } });
      client.cache.removeOptimistic(move.id);
      emit({ type: 'saved', move });
    },
    discard: (moves, error) => {
      if (dragging.current) { deferred.current = { moves, error }; emit({ type: 'failed-during-drag' }); return; }
      rollback(moves, error);
    },
    onChange: pending => {
      if (pending > 0) setStatus({ kind: 'saving', pending });
      else if (statusRef.current.kind === 'saving') setStatus({ kind: 'saved' });
    },
  });

  const beginDrag = useCallback(() => { dragging.current = true; }, []);

  const endDrag = useCallback((move: Move | null) => {
    dragging.current = false;
    if (deferred.current) {
      // A save failed mid-drag: this drop was made on an order that is being rolled back, so it is cancelled too.
      const { moves, error } = deferred.current;
      deferred.current = null;
      if (move) emit({ type: 'drop-cancelled' });
      rollback(moves, error);
      return;
    }
    if (!move) return;
    const { client, lists } = optsRef.current;
    client.cache.recordOptimisticTransaction(c => cacheMove(c, move, lists), move.id);
    emit({ type: 'moved', move });
    queue.current!.push(move);
  }, []);

  return { status, beginDrag, endDrag };
}
