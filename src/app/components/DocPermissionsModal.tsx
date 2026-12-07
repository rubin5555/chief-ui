import { useState, useRef, useEffect, type ReactNode } from 'react';
import { User, ChevronDown, Eye, X, Phone, FileEdit, Trash2, Search, Plus, FileText, FileSpreadsheet, Users, Layers, List, PenLine, UserCheck, Network, Check, Download, Inbox, Clock, XCircle, CheckCircle2, Undo2, RotateCcw, ListChecks, LayoutGrid, type LucideIcon } from 'lucide-react';

// ─── Document clause hierarchy ───────────────────────────────────────────────
const PERM_DOC_STRUCTURE = [
  { id: 'ch1', title: 'מבוא', sections: [
    { id: 's1', num: '1', title: 'כללי', subs: [
      { id: 'ss11', title: 'רקע ומטרות' },
      { id: 'ss12', title: 'הגדרות' },
      { id: 'ss13', title: 'תחולה' },
    ]},
    { id: 's2', num: '2', title: 'אחריות', subs: [
      { id: 'ss21', title: 'אחריות מנהלית' },
      { id: 'ss22', title: 'אחריות תפעולית' },
    ]},
  ]},
  { id: 'ch2', title: 'הוראות ביצוע', sections: [
    { id: 's3', num: '3', title: 'נהלים', subs: [
      { id: 'ss31', title: 'נוהל קבלה' },
      { id: 'ss32', title: 'נוהל שחרור' },
      { id: 'ss33', title: 'נוהל חירום' },
    ]},
    { id: 's4', num: '4', title: 'דיווח', subs: [
      { id: 'ss41', title: 'דיווח שוטף' },
      { id: 'ss42', title: 'דיווח חריגים' },
    ]},
  ]},
  { id: 'ch3', title: 'נספחים', sections: [
    { id: 's5', num: '5', title: 'טפסים', subs: [
      { id: 'ss51', title: 'טופס א׳' },
      { id: 'ss52', title: 'טופס ב׳' },
    ]},
  ]},
];

// ─── Data for DocPermissionsModal ────────────────────────────────────────────
const PERM_PEOPLE_POOL = [
  { id: 'p1',  name: 'אבי כהן',     idNumber: '012345678', environment: 'ארגון א׳' },
  { id: 'p2',  name: 'שרה לוי',      idNumber: '023456789', environment: 'ארגון ב׳' },
  { id: 'p3',  name: 'משה ישראלי',   idNumber: '034567890', environment: 'ארגון א׳' },
  { id: 'p4',  name: 'רחל דוד',      idNumber: '045678901', environment: 'ארגון ג׳' },
  { id: 'p5',  name: 'יוסף מזרחי',   idNumber: '056789012', environment: 'ארגון ב׳' },
  { id: 'p6',  name: 'מירי פרץ',     idNumber: '067890123', environment: 'ארגון א׳' },
  { id: 'p7',  name: 'דני אברהם',    idNumber: '078901234', environment: 'ארגון ד׳' },
  { id: 'p8',  name: 'לאה כץ',       idNumber: '089012345', environment: 'ארגון ב׳' },
  { id: 'p9',  name: 'אורן שמש',     idNumber: '090123456', environment: 'ארגון א׳' },
  { id: 'p10', name: 'נועה גרין',    idNumber: '101234567', environment: 'ארגון ג׳' },
  { id: 'p11', name: 'יעקב בן-דוד', idNumber: '112345678', environment: 'ארגון א׳' },
  { id: 'p12', name: 'תמר ברק',      idNumber: '123456789', environment: 'ארגון ב׳' },
  { id: 'p13', name: 'עמי שלו',      idNumber: '134567890', environment: 'ארגון ד׳' },
  { id: 'p14', name: 'ריקי נחום',    idNumber: '145678901', environment: 'ארגון א׳' },
  { id: 'p15', name: 'גיל אלון',     idNumber: '156789012', environment: 'ארגון ג׳' },
];
const PERM_NETWORK_PEOPLE = [
  { id: 'n1', name: 'דוד לוי',      idNumber: '201234567', environment: 'ארגון א׳', network: 'sodi'      as const, networkLabel: 'מערכת סודי'  },
  { id: 'n2', name: 'רונית שפיר',   idNumber: '202345678', environment: 'ארגון ב׳', network: 'sodi'      as const, networkLabel: 'מערכת סודי'  },
  { id: 'n3', name: 'אייל כץ',      idNumber: '203456789', environment: 'ארגון א׳', network: 'sodi'      as const, networkLabel: 'מערכת סודי'  },
  { id: 'n4', name: 'מיכל אברמוב', idNumber: '204567890', environment: 'ארגון ג׳', network: 'sodi'      as const, networkLabel: 'מערכת סודי'  },
  { id: 'n5', name: 'גדעון רוזן',   idNumber: '301234567', environment: 'ארגון ב׳', network: 'aman'      as const, networkLabel: 'אמ"ן'         },
  { id: 'n6', name: 'טל חיים',      idNumber: '302345678', environment: 'ארגון א׳', network: 'aman'      as const, networkLabel: 'אמ"ן'         },
  { id: 'n7', name: 'שירה בן-דוד', idNumber: '303456789', environment: 'ארגון ג׳', network: 'aman'      as const, networkLabel: 'אמ"ן'         },
  { id: 'n8', name: 'אלון מזרחי',   idNumber: '401234567', environment: 'ארגון א׳', network: 'sodibioti' as const, networkLabel: 'סודי ביותר'  },
  { id: 'n9', name: 'יפית הרוש',    idNumber: '402345678', environment: 'ארגון ב׳', network: 'sodibioti' as const, networkLabel: 'סודי ביותר'  },
];
const PERM_DOCS_DATA = [
  { id: 'd1', name: 'נוהל בטיחות 2026',  environment: 'ארגון א׳', lastUpdate: '10/05/2026', orderNum: '001', updateNum: 'גרסה 2', docType: 'נוהל', refNum: '1001',
    distribution: [
      { id: 'p1', name: 'אבי כהן',   idNumber: '012345678', environment: 'ארגון א׳' },
      { id: 'p2', name: 'שרה לוי',    idNumber: '023456789', environment: 'ארגון ב׳' },
      { id: 'p7', name: 'דני אברהם', idNumber: '078901234', environment: 'ארגון ד׳' },
      { id: 'p9',  name: 'אורן שמש', idNumber: '090123456', environment: 'ארגון א׳' },
      { id: 'p10', name: 'נועה גרין', idNumber: '101234567', environment: 'ארגון ג׳' },
      { id: 'p14', name: 'ריקי נחום', idNumber: '145678901', environment: 'ארגון א׳' },
    ]},
  { id: 'd2', name: 'נוהל גיוס עובדים', environment: 'ארגון ב׳', lastUpdate: '08/05/2026', orderNum: '002', updateNum: 'גרסה 1', docType: 'נוהל', refNum: '1002',
    distribution: [
      { id: 'p3', name: 'משה ישראלי', idNumber: '034567890', environment: 'ארגון א׳' },
      { id: 'p8', name: 'לאה כץ',     idNumber: '089012345', environment: 'ארגון ב׳' },
    ]},
  { id: 'd3', name: 'תקנון משמעת',       environment: 'ארגון א׳', lastUpdate: '05/05/2026', orderNum: '003', updateNum: 'גרסה 3', docType: 'תקנון', refNum: '1003',
    distribution: [
      { id: 'p9',  name: 'אורן שמש', idNumber: '090123456', environment: 'ארגון א׳' },
      { id: 'p10', name: 'נועה גרין', idNumber: '101234567', environment: 'ארגון ג׳' },
      { id: 'p14', name: 'ריקי נחום', idNumber: '145678901', environment: 'ארגון א׳' },
      { id: 'p4', name: 'רחל דוד',    idNumber: '045678901', environment: 'ארגון ג׳' },
    ]},
  { id: 'd4', name: 'נוהל רכש ואספקה',  environment: 'ארגון ג׳', lastUpdate: '03/05/2026', orderNum: '004', updateNum: 'גרסה 1', docType: 'נוהל', refNum: '1004',
    distribution: [
      { id: 'p5', name: 'יוסף מזרחי', idNumber: '056789012', environment: 'ארגון ב׳' },
      { id: 'p11', name: 'יעקב בן-דוד', idNumber: '112345678', environment: 'ארגון א׳' },
    ]},
];
const PERM_HAMAL_GROUPS = [
  { id: 'h1', name: 'חמל ביטחון שטח', type: 'ביטחוני',  environment: 'ארגון א׳',
    members: [
      { id: 'p1', name: 'אבי כהן',   idNumber: '012345678', environment: 'ארגון א׳' },
      { id: 'p2', name: 'שרה לוי',    idNumber: '023456789', environment: 'ארגון ב׳' },
      { id: 'p6', name: 'מירי פרץ',   idNumber: '067890123', environment: 'ארגון א׳' },
      { id: 'p11', name: 'יעקב בן-דוד', idNumber: '112345678', environment: 'ארגון א׳' },
    ]},
  { id: 'h2', name: 'חמל לוגיסטי',      type: 'לוגיסטי',  environment: 'ארגון ב׳',
    members: [
      { id: 'p3', name: 'משה ישראלי', idNumber: '034567890', environment: 'ארגון א׳' },
      { id: 'p8', name: 'לאה כץ',     idNumber: '089012345', environment: 'ארגון ב׳' },
      { id: 'p5', name: 'יוסף מזרחי', idNumber: '056789012', environment: 'ארגון ב׳' },
    ]},
  { id: 'h3', name: 'חמל מודיעין',      type: 'מודיעיני', environment: 'ארגון א׳',
    members: [
      { id: 'p9',  name: 'אורן שמש', idNumber: '090123456', environment: 'ארגון א׳' },
      { id: 'p10', name: 'נועה גרין', idNumber: '101234567', environment: 'ארגון ג׳' },
    ]},
  { id: 'h4', name: 'חמל תקשורת',       type: 'תקשורתי', environment: 'ארגון ג׳',
    members: [
      { id: 'p14', name: 'ריקי נחום', idNumber: '145678901', environment: 'ארגון א׳' },
      { id: 'p12', name: 'תמר ברק',   idNumber: '123456789', environment: 'ארגון ב׳' },
    ]},
  { id: 'h5', name: 'חמל רפואי',         type: 'רפואי',    environment: 'ארגון ב׳',
    members: [
      { id: 'p15', name: 'דנה אלון',   idNumber: '156789012', environment: 'ארגון ב׳' },
      { id: 'p16', name: 'רון שפירא',  idNumber: '167890123', environment: 'ארגון א׳' },
      { id: 'p17', name: 'מיכל דוד',   idNumber: '178901234', environment: 'ארגון ג׳' },
      { id: 'p18', name: 'אלי גולן',   idNumber: '189012345', environment: 'ארגון ב׳' },
    ]},
];
const PERM_MIRAZ_GROUPS = [
  { id: 'm1', name: "מיראז' קרבי",   type: 'קרבי',     environment: 'ארגון א׳',
    members: [
      { id: 'p1', name: 'אבי כהן',  idNumber: '012345678', environment: 'ארגון א׳' },
      { id: 'p6', name: 'מירי פרץ', idNumber: '067890123', environment: 'ארגון א׳' },
      { id: 'p11', name: 'יעקב בן-דוד', idNumber: '112345678', environment: 'ארגון א׳' },
    ]},
  { id: 'm2', name: "מיראז' סייבר",  type: 'סייבר',    environment: 'ארגון ב׳',
    members: [
      { id: 'p2',  name: 'שרה לוי',  idNumber: '023456789', environment: 'ארגון ב׳' },
      { id: 'p12', name: 'תמר ברק',  idNumber: '123456789', environment: 'ארגון ב׳' },
      { id: 'p10', name: 'נועה גרין', idNumber: '101234567', environment: 'ארגון ג׳' },
    ]},
  { id: 'm3', name: "מיראז' מודיעין", type: 'מודיעיני', environment: 'ארגון א׳',
    members: [
      { id: 'p9',  name: 'אורן שמש',  idNumber: '090123456', environment: 'ארגון א׳' },
      { id: 'p13', name: 'דני אברהם', idNumber: '134567890', environment: 'ארגון ב׳' },
    ]},
  { id: 'm4', name: "מיראז' לוגיסטי", type: 'לוגיסטי', environment: 'ארגון ג׳',
    members: [
      { id: 'p3', name: 'משה ישראלי', idNumber: '034567890', environment: 'ארגון א׳' },
      { id: 'p5', name: 'יוסף מזרחי', idNumber: '056789012', environment: 'ארגון ב׳' },
      { id: 'p8', name: 'לאה כץ',     idNumber: '089012345', environment: 'ארגון ב׳' },
    ]},
  { id: 'm5', name: "מיראז' רפואי",   type: 'רפואי',    environment: 'ארגון ב׳',
    members: [
      { id: 'p15', name: 'דנה אלון',  idNumber: '156789012', environment: 'ארגון ב׳' },
      { id: 'p16', name: 'רון שפירא', idNumber: '167890123', environment: 'ארגון א׳' },
      { id: 'p17', name: 'מיכל דוד',  idNumber: '178901234', environment: 'ארגון ג׳' },
      { id: 'p18', name: 'אלי גולן',  idNumber: '189012345', environment: 'ארגון ב׳' },
    ]},
];
const PERM_PERSONAL_LISTS = [
  { id: 'pl1', name: 'רשימת הפצה — מטה מבצעי', members: [
      { id: 'p1', name: 'אבי כהן',   idNumber: '012345678', environment: 'ארגון א׳' },
      { id: 'p2', name: 'שרה לוי',   idNumber: '023456789', environment: 'ארגון ב׳' },
      { id: 'p3', name: 'משה ישראלי',idNumber: '034567890', environment: 'ארגון א׳' },
    ]},
  { id: 'pl2', name: 'רשימת הפצה — לוגיסטיקה', members: [
      { id: 'p5', name: 'יוסף מזרחי', idNumber: '056789012', environment: 'ארגון ב׳' },
      { id: 'p8', name: 'לאה כץ',     idNumber: '089012345', environment: 'ארגון ב׳' },
      { id: 'p9', name: 'אורן שמש',   idNumber: '090123456', environment: 'ארגון א׳' },
      { id: 'p10', name: 'נועה גרין', idNumber: '101234567', environment: 'ארגון ג׳' },
    ]},
  { id: 'pl3', name: 'צוות מודיעין — רשימה א׳', members: [
      { id: 'p11', name: 'יעקב בן-דוד', idNumber: '112345678', environment: 'ארגון א׳' },
      { id: 'p12', name: 'תמר ברק',     idNumber: '123456789', environment: 'ארגון ב׳' },
    ]},
];

// ─── DocPermissionsModal ──────────────────────────────────────────────────────
type PermUser = { id: string; name: string; idNumber: string; environment: string; subLabel?: string };

type PermRequestStatus = 'pending' | 'approved' | 'rejected';
type PermRequest = {
  id: string;
  user: PermUser;
  // fields filled in the "בקשת הרשאה" dialog
  role: string;
  phone: string;
  reason: string;
  date: string;
  status: PermRequestStatus;
  handledBy?: string;
  handledAt?: string;
  rejectReason?: string;
};
const PERM_REQUESTS_DATA: PermRequest[] = [
  { id: 'r1', user: { id: 'p4',  name: 'רחל דוד',     idNumber: '045678901', environment: 'ארגון ג׳' },
    role: 'קצינת לוגיסטיקה', phone: '050-1234567',
    reason: 'אני אחראית על תיאום הלוגיסטיקה ונדרשת לי גישה לפקודה המופצת.', date: 'היום, 09:42', status: 'pending' },
  { id: 'r2', user: { id: 'p13', name: 'עמי שלו',     idNumber: '134567890', environment: 'ארגון ד׳' },
    role: 'רמ״ד תכנון', phone: '052-7654321',
    reason: 'הפקודה רלוונטית לתחום האחריות שלי ואינני ברשימת התפוצה.', date: 'היום, 08:15', status: 'pending' },
  { id: 'r3', user: { id: 'p15', name: 'גיל אלון',    idNumber: '156789012', environment: 'ארגון ג׳' },
    role: 'קצין מבצעים', phone: '054-3322110',
    reason: 'אני מתכלל את פעילות המבצעים בגזרה וצריך להכיר את הוראות הפקודה.', date: 'אתמול, 17:30', status: 'pending' },
  { id: 'r4', user: { id: 'n2',  name: 'רונית שפיר',  idNumber: '202345678', environment: 'ארגון ב׳', subLabel: 'מערכת סודי' },
    role: 'ע. ראש מדור', phone: '053-9988776',
    reason: 'נדרשת לי גישה לפקודה לצורך תיאום מול היחידה.', date: 'אתמול, 11:05', status: 'pending' },
  { id: 'r5', user: { id: 'p7',  name: 'דני אברהם',   idNumber: '078901234', environment: 'ארגון ד׳' },
    role: 'סגן רמ״ד', phone: '050-5566778',
    reason: 'מחליף את רמ״ד בזמן היעדרותו.', date: '12/11/2026', status: 'approved', handledBy: 'אבי כהן', handledAt: '12/11/2026' },
  { id: 'r6', user: { id: 'p12', name: 'תמר ברק',     idNumber: '123456789', environment: 'ארגון ב׳' },
    role: 'מש״קית הדרכה', phone: '058-4433221',
    reason: 'לצורך הכנת מצגת.', date: '10/11/2026', status: 'rejected', handledBy: 'אבי כהן', handledAt: '11/11/2026', rejectReason: 'הפקודה אינה רלוונטית לתפקידך.' },
];

// ─── Grants model ─────────────────────────────────────────────────────────────
// A grant = one person holding one permission type, received through one source ("via"),
// optionally scoped to a clause (section editors / approvers).
type ViaKind = 'direct' | 'hamal' | 'miraz' | 'list' | 'doc' | 'excel' | 'request';
type Via = { kind: ViaKind; id: string; label: string };
type Grant = { perm: number; person: PermUser; via: Via; clause?: string;
  /** saved removal of one member from a group/list — kept so the group shows who was taken out */
  excluded?: boolean };
const isGroupVia = (v: Via) => v.kind !== 'direct' && v.kind !== 'request';

const viaKey = (v: Via) => `${v.kind}:${v.id}`;
const grantKey = (g: Grant) => `${g.perm}|${g.person.id}|${viaKey(g.via)}|${g.clause ?? ''}`;

// Calm palette — same family as the field-type badges in the template source-fields panel
const VIA_META: Record<ViaKind, { label: string; Icon: LucideIcon; bg: string; fg: string }> = {
  direct:  { label: 'ישיר',          Icon: User,            bg: '#EEF1F5', fg: '#475569' },
  hamal:   { label: 'קבוצת חמ"ל',    Icon: Users,           bg: '#E3F2FB', fg: '#0369A1' },
  miraz:   { label: "קבוצת מיראז'",  Icon: Layers,          bg: '#E6ECF5', fg: '#1B3A6B' },
  list:    { label: 'רשימת תפוצה',   Icon: List,            bg: '#E0F4F1', fg: '#0F766E' },
  doc:     { label: 'ממסמך קיים',    Icon: FileText,        bg: '#ECEBFA', fg: '#4F46A5' },
  excel:   { label: 'Excel',         Icon: FileSpreadsheet, bg: '#E7F3EC', fg: '#1D6F42' },
  request: { label: 'בקשת הרשאה',    Icon: Inbox,           bg: '#EEF1F5', fg: '#475569' },
};
const DIRECT_VIA: Via = { kind: 'direct', id: 'direct', label: 'ישיר' };

// Clause labels for section editors / approvers
const PERM_CLAUSES: { id: string; num: string; title: string; label: string; chapter: string; path: string; depth: 0 | 1 }[] = PERM_DOC_STRUCTURE.flatMap(ch =>
  ch.sections.flatMap(s => [
    { id: s.id, num: s.num, title: s.title, label: `${s.num}. ${s.title}`, chapter: ch.title, path: ch.title, depth: 0 as const },
    ...s.subs.map((ss, i) => ({ id: ss.id, num: `${s.num}.${i + 1}`, title: ss.title, label: `${s.num}.${i + 1} ${ss.title}`, chapter: ch.title, path: `${ch.title} › ${s.num}. ${s.title}`, depth: 1 as const })),
  ]));
const clauseLabel = (id?: string) => PERM_CLAUSES.find(c => c.id === id)?.label ?? '';

const CHANGE = {
  added:   { bar: '#7CC29A', bg: '#E6F4EC', fg: '#2F7A50' },
  removed: { bar: '#E2A3A3', bg: '#FBECEC', fg: '#A23B3B' },
};

function ViaTile({ kind, size = 24 }: { kind: ViaKind; size?: number }) {
  const m = VIA_META[kind];
  return (
    <span className="group/via relative flex-shrink-0" aria-label={m.label}>
      <span className="rounded-md flex items-center justify-center" style={{ width: size, height: size, background: m.bg, color: m.fg }}>
        <m.Icon className={size > 22 ? 'w-3.5 h-3.5' : 'w-3 h-3'} strokeWidth={2} />
      </span>
      <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 rounded-md bg-gray-900 text-white text-[11px] font-medium whitespace-nowrap shadow-lg opacity-0 group-hover/via:opacity-100 transition-opacity z-20">
        {m.label}
      </span>
    </span>
  );
}

// The signed-in user (mock). Nobody can remove themselves from "ניהול פקודה".
const ME: PermUser = { id: 'me', name: 'יונתן מור', idNumber: '198765432', environment: 'ארגון א׳' };
const MGMT_PERM = 2;
const isSelfLocked = (g: Grant) => g.perm === MGMT_PERM && g.person.id === ME.id;

// Seed so the dialog opens with realistic content
const SEED_GRANTS: Grant[] = (() => {
  const P = (id: string) => PERM_PEOPLE_POOL.find(p => p.id === id)!;
  const miraz = PERM_MIRAZ_GROUPS[0];
  const list = PERM_PERSONAL_LISTS[0];
  const g: Grant[] = [];
  ['p7', 'p9'].forEach(id => g.push({ perm: 0, person: P(id), via: DIRECT_VIA }));
  miraz.members.forEach(m => g.push({ perm: 0, person: m, via: { kind: 'miraz', id: miraz.id, label: miraz.name } }));
  list.members.forEach(m => g.push({ perm: 0, person: m, via: { kind: 'list', id: list.id, label: list.name } }));
  g.push({ perm: 1, person: P('p3'), via: DIRECT_VIA });
  g.push({ perm: 2, person: ME, via: DIRECT_VIA });
  g.push({ perm: 2, person: P('p1'), via: DIRECT_VIA });
  g.push({ perm: 3, person: P('p2'), via: DIRECT_VIA, clause: 's1' });
  g.push({ perm: 3, person: P('p2'), via: DIRECT_VIA, clause: 's3' });
  g.push({ perm: 3, person: P('p6'), via: DIRECT_VIA, clause: 'ss21' });
  g.push({ perm: 4, person: P('p1'), via: DIRECT_VIA, clause: 's3' });
  return g;
})();

type BasketItem = { via: Via; people: PermUser[] };

// In-memory "saved" permissions, so reopening the dialog shows what was saved with "אישור"
let SAVED_GRANTS: Grant[] = SEED_GRANTS;

/** "Add" dialog: sources on the right, a basket of everything picked (across all sources) on the left. */
function AddPermissionsDialog({ permLabel, clauseMode, initialClauses = [], isGranted, onAdd, onClose }: {
  permLabel: string; clauseMode: boolean; initialClauses?: string[];
  isGranted: (personId: string) => boolean;
  onAdd: (items: BasketItem[], clauses: string[]) => void;
  onClose: () => void;
}) {
  type Src = 'network' | 'doc' | 'hamal' | 'miraz' | 'personal' | 'excel';
  const [src, setSrc] = useState<Src>('network');
  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [networkFilter, setNetworkFilter] = useState<'sodibioti' | 'sodi' | 'aman'>('sodibioti');
  const [docTab, setDocTab] = useState<'distributed' | 'drafts'>('distributed');
  const [listTab, setListTab] = useState<'mine' | 'all'>('mine');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [clauses, setClauses] = useState<string[]>(initialClauses);
  const [clauseOpen, setClauseOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualUser, setManualUser] = useState('');
  const [manualName, setManualName] = useState('');
  const [confirmClose, setConfirmClose] = useState(false);

  const inBasket = (v: Via) => basket.some(b => viaKey(b.via) === viaKey(v));
  const personInBasket = (id: string) => basket.some(b => b.people.some(p => p.id === id));
  const toggleItem = (item: BasketItem) =>
    setBasket(p => p.some(b => viaKey(b.via) === viaKey(item.via)) ? p.filter(b => viaKey(b.via) !== viaKey(item.via)) : [...p, item]);
  const addPerson = (p: PermUser) => {
    if (personInBasket(p.id) && basket.some(b => b.via.kind === 'direct' && b.people[0]?.id === p.id)) return;
    setBasket(prev => [...prev, { via: { kind: 'direct', id: p.id, label: p.name }, people: [p] }]);
  };
  const newPeople = new Set(basket.flatMap(b => b.people).filter(p => !isGranted(p.id)).map(p => p.id));
  const canAdd = basket.length > 0 && (!clauseMode || clauses.length > 0);
  const requestClose = () => { if (basket.length) setConfirmClose(true); else onClose(); };

  const switchSrc = (s: Src) => { setSrc(s); setQ(''); setExpanded(null); setSearchOpen(false); setManualOpen(false); };
  const SOURCES: { key: Src; label: string; Icon: LucideIcon }[] = [
    { key: 'network',  label: 'הוסף מרשתות',   Icon: Network },
    { key: 'doc',      label: 'ממסמך קיים',    Icon: FileText },
    { key: 'hamal',    label: 'קבוצות חמ"ל',   Icon: Users },
    { key: 'miraz',    label: "קבוצות מיראז'", Icon: Layers },
    { key: 'personal', label: 'אזור אישי',      Icon: List },
    { key: 'excel',    label: 'Excel',          Icon: FileSpreadsheet },
  ];

  const peopleResults = q.trim()
    ? [...PERM_NETWORK_PEOPLE.filter(p => p.network === networkFilter).map(p => ({ ...p, subLabel: p.networkLabel })), ...PERM_PEOPLE_POOL]
        .filter(p => p.name.includes(q) || p.idNumber.includes(q))
    : [];

  // generic expandable checkbox row for groups / lists / docs
  const PickRow = ({ via, people, title, meta }: { via: Via; people: PermUser[]; title: string; meta?: ReactNode }) => {
    const allGranted = people.length > 0 && people.every(p => isGranted(p.id));
    const sel = inBasket(via);
    const open = expanded === via.id;
    return (
      <div className="border-b border-gray-50 last:border-0">
        <div className={`grid items-center px-4 py-2.5 transition-colors ${allGranted ? '' : 'cursor-pointer'} ${sel ? 'bg-[#EEF4FF]' : 'hover:bg-gray-50'}`}
          style={{ gridTemplateColumns: '24px 1fr auto 28px', columnGap: 8 }}
          onClick={() => !allGranted && toggleItem({ via, people })}>
          <span className={`w-[18px] h-[18px] rounded border-[1.5px] flex items-center justify-center ${allGranted ? 'border-gray-200' : sel ? 'bg-[#1B3A6B] border-[#1B3A6B]' : 'border-gray-300'}`}>
            {allGranted ? <Check className="w-3 h-3 text-gray-300" strokeWidth={2.5} /> : sel && <Check className="w-3 h-3 text-white" />}
          </span>
          <span className={`text-xs font-medium truncate ${allGranted ? 'text-gray-400' : 'text-gray-800'}`}>
            {title} <span className="font-normal text-gray-400">({people.length})</span>
          </span>
          <span className="flex items-center gap-2 text-[11px] text-gray-400 whitespace-nowrap">
            {meta}{allGranted && <span>כבר מורשים</span>}
          </span>
          <button type="button" onClick={e => { e.stopPropagation(); setExpanded(open ? null : via.id); }} aria-label="הצגת חברים"
            className="flex items-center justify-center w-6 h-6 rounded hover:bg-gray-200 transition-colors">
            <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
        {open && (
          <div className="bg-blue-50/40 border-t border-blue-100 py-1">
            {people.map(p => (
              <div key={p.id} className="grid items-center px-4 py-1.5" style={{ gridTemplateColumns: '24px 1fr 90px 80px', columnGap: 8 }}>
                <span />
                <span className={`text-[11px] font-medium truncate ${isGranted(p.id) ? 'text-gray-400' : 'text-gray-700'}`}>{p.name}</span>
                <span className="text-[11px] text-gray-500 tabular-nums text-center">{p.idNumber}</span>
                <span className="text-[11px] text-gray-400 text-center">{isGranted(p.id) ? 'כבר מורשה' : p.environment}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };
  const ListHeader = ({ label }: { label: string }) => (
    <div className="sticky top-0 z-10 grid items-center px-4 py-2 text-[10px] font-semibold text-gray-500 select-none"
      style={{ background: '#EBEBEB', gridTemplateColumns: '24px 1fr auto 28px', columnGap: 8 }}>
      <span /><span>{label}</span><span /><span />
    </div>
  );
  const SubTabs = ({ tabs, value, onChange }: { tabs: readonly (readonly [string, string])[]; value: string; onChange: (v: string) => void }) => (
    <div className="flex gap-5 px-4 border-b border-gray-100 flex-shrink-0">
      {tabs.map(([val, label]) => (
        <button key={val} type="button" onClick={() => onChange(val)}
          className={`relative py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${value === val ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}>
          {label}
          {value === val && <span className="absolute bottom-0 right-0 left-0 h-0.5 rounded-full bg-gray-900" />}
        </button>
      ))}
    </div>
  );

  // basket grouped by source kind
  const basketGroups = (Object.keys(VIA_META) as ViaKind[])
    .map(kind => ({ kind, items: basket.filter(b => b.via.kind === kind) }))
    .filter(g => g.items.length);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center" dir="rtl">
      <div className="absolute inset-0 bg-gray-900/30" onMouseDown={requestClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden w-[1040px] max-w-[94%] h-[560px] max-h-[94%]"
        onMouseDown={e => e.stopPropagation()}>
        {/* header */}
        <div className="flex items-center justify-between px-7 py-4 border-b border-gray-100 flex-shrink-0">
          <h3 className="text-lg font-bold text-gray-900">הוספה ל{permLabel}</h3>
          <button type="button" onClick={requestClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors" aria-label="סגירה">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex-1 flex min-h-0">
          {/* RIGHT: sources */}
          <div className="w-[560px] flex-shrink-0 flex flex-col border-l border-gray-100 min-h-0">
            {clauseMode && (
              <div className="px-4 pt-3.5 flex-shrink-0 relative">
                <p className="text-[11px] text-gray-400 mb-1.5 font-medium">לאילו סעיפים להוסיף</p>
                <button type="button" onClick={() => setClauseOpen(o => !o)}
                  className={`w-full min-h-[40px] flex items-center gap-1.5 flex-wrap px-2.5 py-1.5 border rounded-xl text-right transition-colors ${clauses.length ? 'border-gray-200' : 'border-amber-300 bg-amber-50/40'}`}>
                  {clauses.length === 0
                    ? <span className="text-xs text-gray-400 px-1">בחר סעיף אחד או יותר...</span>
                    : clauses.map(c => (
                      <span key={c} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#EEF4FF] text-[#1B3A6B]">
                        {clauseLabel(c)}
                        <span role="button" aria-label="הסרה" onClick={e => { e.stopPropagation(); setClauses(p => p.filter(x => x !== c)); }}><X className="w-3 h-3" /></span>
                      </span>
                    ))}
                  <ChevronDown className={`w-3.5 h-3.5 text-gray-400 mr-auto transition-transform ${clauseOpen ? 'rotate-180' : ''}`} />
                </button>
                {clauseOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setClauseOpen(false)} />
                    <div className="absolute right-4 left-4 top-full mt-1 z-40 bg-white border border-gray-100 rounded-xl shadow-xl max-h-64 overflow-y-auto py-1">
                      {PERM_DOC_STRUCTURE.map(ch => (
                        <div key={ch.id}>
                          <p className="px-3 pt-2 pb-1 text-[11px] font-bold text-[#1B3A6B]">{ch.title}</p>
                          {PERM_CLAUSES.filter(c => c.chapter === ch.title).map(c => {
                            const on = clauses.includes(c.id);
                            return (
                              <button key={c.id} type="button" onClick={() => setClauses(p => on ? p.filter(x => x !== c.id) : [...p, c.id])}
                                className="w-full flex items-center gap-2 py-1.5 hover:bg-gray-50 text-right" style={{ paddingRight: c.depth ? 34 : 14, paddingLeft: 12 }}>
                                <span className={`w-4 h-4 rounded border-[1.5px] flex items-center justify-center flex-shrink-0 ${on ? 'bg-[#1B3A6B] border-[#1B3A6B]' : 'border-gray-300'}`}>
                                  {on && <Check className="w-2.5 h-2.5 text-white" />}
                                </span>
                                <span className={`text-xs ${c.depth ? 'text-gray-600' : 'font-semibold text-gray-800'}`}>{c.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="px-4 pt-3.5 pb-3 flex-shrink-0">
              <p className="text-[11px] text-gray-400 mb-2 font-medium">הוספה מ־</p>
              <div className="grid grid-cols-3 gap-1.5">
                {SOURCES.map(({ key, label, Icon }) => {
                  const active = src === key;
                  return (
                    <button key={key} type="button" onClick={() => switchSrc(key)}
                      className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border transition-all text-right ${active ? '' : 'border-gray-100 bg-gray-50/60 hover:bg-white hover:border-gray-200 hover:shadow-sm'}`}
                      style={active ? { background: '#1B3A6B07', borderColor: '#1B3A6B35', boxShadow: '0 1px 3px rgba(27,58,107,0.08)' } : undefined}>
                      <span className="w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={active ? { background: '#1B3A6B18' } : { background: 'white', border: '1px solid #f3f4f6' }}>
                        <Icon className="w-2.5 h-2.5" style={{ color: active ? '#1B3A6B' : key === 'excel' ? '#1D6F42' : '#9ca3af' }} />
                      </span>
                      <span className="text-[11px] font-semibold truncate" style={{ color: active ? '#1B3A6B' : '#374151' }}>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {src !== 'excel' && (
              <div className="px-4 pb-3 flex-shrink-0 flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input type="text" value={q} dir="rtl" autoComplete="off"
                    onChange={e => { setQ(e.target.value); setSearchOpen(true); }}
                    onFocus={() => setSearchOpen(true)}
                    onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
                    placeholder={src === 'network' ? 'הוספה או חיפוש לפי שם או ת.ז...' : src === 'doc' ? 'חיפוש מסמך...' : src === 'personal' ? 'חיפוש רשימה...' : 'חיפוש קבוצה...'}
                    className="w-full pr-9 pl-4 py-2.5 border border-gray-200 rounded-xl text-sm text-right focus:outline-none focus:border-[#1B3A6B] bg-white transition-colors" />
                  {src === 'network' && searchOpen && q.trim() !== '' && (
                    <div className="absolute top-full right-0 left-0 mt-1.5 z-30 rounded-xl border border-gray-100 bg-white shadow-lg max-h-64 overflow-y-auto">
                      {peopleResults.length === 0
                        ? <div className="py-5 text-center text-sm text-gray-400">לא נמצאו תוצאות</div>
                        : peopleResults.map(p => {
                          const granted = isGranted(p.id);
                          const picked = personInBasket(p.id);
                          const disabled = granted || picked;
                          return (
                            <button key={p.id} type="button" disabled={disabled}
                              onMouseDown={() => { if (disabled) return; addPerson(p); setQ(''); setSearchOpen(false); }}
                              className={`w-full flex items-center gap-3 px-4 py-2.5 border-b border-gray-50 last:border-0 text-right transition-colors ${disabled ? 'cursor-default' : 'hover:bg-gray-50'}`}>
                              <div className="flex-1 min-w-0">
                                <p className={`text-sm font-medium truncate ${disabled ? 'text-gray-400' : 'text-gray-800'}`}>{p.name}</p>
                                <p className="text-xs text-gray-400">{p.idNumber}{(p as { subLabel?: string }).subLabel && <span className="mr-1.5 text-gray-300">· {(p as { subLabel?: string }).subLabel}</span>}</p>
                              </div>
                              {granted ? <span className="text-[11px] text-gray-400 flex-shrink-0">כבר מורשה</span>
                                : picked ? <span className="flex items-center gap-1 text-[11px] font-medium text-[#1B3A6B] flex-shrink-0"><Check className="w-3.5 h-3.5" />בסל</span>
                                : <Plus className="w-4 h-4 text-gray-300 flex-shrink-0" />}
                            </button>
                          );
                        })}
                    </div>
                  )}
                </div>
                {src === 'network' && (
                  <button type="button" onClick={() => setManualOpen(o => !o)}
                    className={`flex items-center gap-1 px-3 py-2 text-xs rounded-xl font-semibold transition-colors whitespace-nowrap flex-shrink-0 ${manualOpen ? 'bg-gray-100 text-gray-600' : 'bg-[#1B3A6B] text-white hover:bg-[#152e54]'}`}>
                    {manualOpen ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    הוספה ידנית
                  </button>
                )}
              </div>
            )}

            {src === 'network' && manualOpen && (
              <div className="mx-4 mb-3 p-3 rounded-xl border border-dashed border-[#c7d9ff] bg-[#F8FAFF] grid gap-2 flex-shrink-0" style={{ gridTemplateColumns: '1fr 1fr auto' }}>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white focus-within:border-[#1B3A6B]" dir="ltr">
                  <input type="text" value={manualUser} onChange={e => setManualUser(e.target.value)} placeholder="מזהה משתמש" dir="rtl"
                    className="flex-1 min-w-0 px-2.5 py-2 text-xs focus:outline-none text-right" />
                  <span className="px-2 py-2 text-[11px] text-gray-400 bg-gray-50 border-l border-gray-200 whitespace-nowrap">@army.idf.il</span>
                </div>
                <input type="text" value={manualName} onChange={e => setManualName(e.target.value)} placeholder="שם תצוגה" dir="rtl"
                  className="px-2.5 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1B3A6B] bg-white" />
                <button type="button" disabled={!manualUser.trim() && !manualName.trim()}
                  onClick={() => {
                    const networkLabel = networkFilter === 'sodibioti' ? 'סודי ביותר' : networkFilter === 'sodi' ? 'סודי' : 'אמ"ן';
                    addPerson({ id: `manual-${Date.now()}`, name: manualName.trim() || manualUser.trim(), idNumber: manualUser.trim(), environment: networkLabel });
                    setManualUser(''); setManualName(''); setManualOpen(false);
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#1B3A6B] text-white hover:bg-[#152e54] transition-colors disabled:opacity-40">
                  הוספה
                </button>
              </div>
            )}

            {/* source content */}
            <div className="flex-1 min-h-0 flex flex-col border-t border-gray-100">
              {src === 'network' && (
                <>
                  <SubTabs tabs={[['sodibioti', 'סודי ביותר'], ['sodi', 'סודי'], ['aman', 'אמ"ן']] as const} value={networkFilter} onChange={v => { setNetworkFilter(v as 'sodibioti' | 'sodi' | 'aman'); setQ(''); }} />
                  <div className="flex-1 flex items-center justify-center"><p className="text-xs text-gray-400">חפש לפי שם או ת.ז. להוספה</p></div>
                </>
              )}
              {src === 'doc' && (
                <>
                  <SubTabs tabs={[['distributed', 'פקודות שהופצו'], ['drafts', 'טיוטות']] as const} value={docTab} onChange={v => setDocTab(v as 'distributed' | 'drafts')} />
                  <div className="flex-1 overflow-y-auto">
                    <ListHeader label="שם מסמך" />
                    {PERM_DOCS_DATA.filter(d => !q || d.name.includes(q)).map(d => (
                      <PickRow key={d.id} via={{ kind: 'doc', id: d.id, label: d.name }} people={d.distribution} title={d.name}
                        meta={<span className="tabular-nums">{d.orderNum} · {d.updateNum}</span>} />
                    ))}
                  </div>
                </>
              )}
              {src === 'hamal' && (
                <div className="flex-1 overflow-y-auto">
                  <ListHeader label="שם הקבוצה" />
                  {PERM_HAMAL_GROUPS.filter(g => !q || g.name.includes(q)).map(g => (
                    <PickRow key={g.id} via={{ kind: 'hamal', id: g.id, label: g.name }} people={g.members} title={g.name} />
                  ))}
                </div>
              )}
              {src === 'miraz' && (
                <div className="flex-1 overflow-y-auto">
                  <ListHeader label="שם הקבוצה" />
                  {PERM_MIRAZ_GROUPS.filter(g => !q || g.name.includes(q)).map(g => (
                    <PickRow key={g.id} via={{ kind: 'miraz', id: g.id, label: g.name }} people={g.members} title={g.name} />
                  ))}
                </div>
              )}
              {src === 'personal' && (
                <>
                  <SubTabs tabs={[['mine', 'רשימות של המכלול שלי'], ['all', 'כלל רשימות התפוצה']] as const} value={listTab} onChange={v => setListTab(v as 'mine' | 'all')} />
                  <div className="flex-1 overflow-y-auto">
                    <ListHeader label="שם הרשימה" />
                    {PERM_PERSONAL_LISTS.filter(l => !q || l.name.includes(q)).map(l => (
                      <PickRow key={l.id} via={{ kind: 'list', id: l.id, label: l.name }} people={l.members} title={l.name} />
                    ))}
                  </div>
                </>
              )}
              {src === 'excel' && (
                <div className="flex-1 flex flex-col">
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                    <input type="file" accept=".xlsx,.xls" className="hidden" id="perm-excel-input"
                      onChange={e => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        // mock parse: first rows of column A → people
                        toggleItem({ via: { kind: 'excel', id: f.name, label: f.name }, people: PERM_PEOPLE_POOL.slice(11, 15) });
                        e.target.value = '';
                      }} />
                    <button type="button" onClick={() => document.getElementById('perm-excel-input')?.click()}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white transition-colors hover:opacity-90" style={{ background: '#1D6F42' }}>
                      <Plus className="w-3.5 h-3.5" />ייבוא מאקסל
                    </button>
                    <span className="text-[11px] text-gray-400">קובץ .xlsx עם עמודה A בלבד ורשימת מספרים אישיים</span>
                  </div>
                  <div className="flex-1 flex flex-col items-center justify-center px-6">
                    <div style={{ width: 320, textAlign: 'right', marginBottom: 6 }}><span className="text-xs text-gray-400 font-medium">:לדוגמא</span></div>
                    <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm" style={{ direction: 'ltr', fontSize: 12, userSelect: 'none', width: 320 }}>
                      <div className="flex" style={{ background: '#f8f9fa' }}>
                        <div style={{ width: 32, borderRight: '1px solid #e2e4e7', borderBottom: '1px solid #e2e4e7' }} />
                        {['A', 'B', 'C'].map((col, i) => (
                          <div key={col} style={{ flex: 1, borderRight: i < 2 ? '1px solid #e2e4e7' : undefined, borderBottom: '1px solid #e2e4e7', padding: '4px 8px', textAlign: 'center', fontWeight: 600, background: col === 'A' ? '#1B3A6B' : undefined, color: col === 'A' ? '#fff' : '#555' }}>{col}</div>
                        ))}
                      </div>
                      {['s1234567', 's7654321', 'm1234567', 'm7654321', ''].map((val, i) => (
                        <div key={i} className="flex" style={{ background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                          <div style={{ width: 32, borderRight: '1px solid #e2e4e7', borderBottom: '1px solid #e2e4e7', padding: '4px 0', textAlign: 'center', color: '#aaa', fontSize: 10, background: '#f8f9fa' }}>{i + 1}</div>
                          <div style={{ flex: 1, borderRight: '1px solid #e2e4e7', borderBottom: '1px solid #e2e4e7', padding: '4px 8px', textAlign: 'right' }}>{val}</div>
                          {['', ''].map((_, j) => <div key={j} style={{ flex: 1, borderRight: j < 1 ? '1px solid #e2e4e7' : undefined, borderBottom: '1px solid #e2e4e7' }} />)}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* LEFT: basket */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#FAFBFD]">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 flex-shrink-0">
              <span className="text-sm font-semibold text-gray-800">נבחרו להוספה {basket.length > 0 && <span className="font-normal text-gray-500">({basket.length})</span>}</span>
              {basket.length > 0 && <span className="text-[11px] text-gray-500">{newPeople.size} אנשים חדשים</span>}
            </div>
            <div className="flex-1 overflow-y-auto">
              {basket.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <Users className="w-9 h-9 text-gray-200 mx-auto mb-2.5" />
                  <p className="text-xs text-gray-400 leading-relaxed">בחר אנשים, קבוצות או רשימות מהפאנל הימני.<br />אפשר לשלב כמה מקורות לפני ההוספה.</p>
                </div>
              ) : basketGroups.map(g => (
                <div key={g.kind}>
                  <div className="flex items-center gap-2 px-5 pt-3 pb-1.5 text-[11px] font-semibold text-gray-500">
                    <ViaTile kind={g.kind} size={20} />{g.kind === 'direct' ? 'אנשים' : VIA_META[g.kind].label}
                  </div>
                  {g.items.map(b => {
                    const fresh = b.people.filter(p => !isGranted(p.id)).length;
                    return (
                      <div key={viaKey(b.via)} className="flex items-center gap-3 pr-12 pl-4 py-2 hover:bg-gray-100/60 transition-colors">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-800 truncate">{b.via.kind === 'direct' ? b.people[0].name : b.via.label}</p>
                          <p className="text-[11px] text-gray-400 tabular-nums">
                            {b.via.kind === 'direct' ? b.people[0].idNumber : `${b.people.length} אנשים · ${fresh} חדשים`}
                          </p>
                        </div>
                        <button type="button" onClick={() => setBasket(p => p.filter(x => viaKey(x.via) !== viaKey(b.via)))} aria-label="הסרה מהסל"
                          className="p-1 rounded text-gray-400 hover:text-[#1B3A6B] hover:bg-[#EEF4FF] transition-colors">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* footer */}
        <div className="flex items-center justify-between px-7 py-3.5 border-t border-gray-100 flex-shrink-0">
          <button type="button" onClick={requestClose} className="text-sm text-gray-500 hover:text-gray-700 transition-colors">ביטול</button>
          <div className="flex items-center gap-3">
            {clauseMode && basket.length > 0 && clauses.length === 0 && <span className="text-xs text-amber-700">יש לבחור לפחות סעיף אחד</span>}
            <button type="button" disabled={!canAdd} onClick={() => onAdd(basket, clauses)}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors ${canAdd ? 'bg-[#1B3A6B] text-white hover:bg-[#152e54]' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
              {basket.length ? `הוסף ${basket.length}` : 'הוסף'}
            </button>
          </div>
        </div>

        {confirmClose && (
          <div className="absolute inset-0 bg-gray-900/30 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-[360px] flex flex-col gap-3">
              <p className="font-bold text-gray-900">לסגור בלי להוסיף?</p>
              <p className="text-sm text-gray-500 leading-relaxed">יש {basket.length} פריטים בסל שעדיין לא נוספו. אם תסגור עכשיו, הם לא יתווספו.</p>
              <div className="flex items-center justify-between mt-2">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors">סגירה בלי הוספה</button>
                <button type="button" onClick={() => setConfirmClose(false)} className="px-4 py-2 bg-[#1B3A6B] text-white rounded-xl text-sm font-medium hover:bg-[#152e54] transition-colors">חזרה</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function DocPermissionsModal({ onClose, initialTab = 0, isDistributed = false }: { onClose: () => void; initialTab?: number; isDistributed?: boolean }) {
  const PERMISSIONS = [
    { label: 'צפייה לאחר הפצה', short: 'צפייה אחרי הפצה', role: 'צופה', Icon: Eye,
      desc: 'יכולים לצפות בתוכן הפקודה לאחר הפצתה.' },
    { label: isDistributed ? 'מורשים לייצוא לוורד' : 'צפייה טרם הפצה', short: isDistributed ? 'ייצוא לוורד' : 'צפייה לפני הפצה',
      role: isDistributed ? 'מייצא לוורד' : 'צופה טרם הפצה', Icon: Eye,
      desc: isDistributed
        ? 'יכולים לייצא את הפקודה ל-Word.'
        : 'יכולים לצפות בתוכן הפקודה כשהיא ״בהכנה״ או ״בסבב אישורים״, ולייצא אותה ל-Word ו-PDF.' },
    { label: 'ניהול פקודה', short: 'ניהול פקודה', role: 'מנהל פקודה', Icon: Network,
      desc: 'מנהלים את הפקודה כמו ״בעל פקודה״: עורכים ומאשרים את כל הסעיפים ומשנים את סדר הפקודה.' },
    { label: 'עורכי סעיפים', short: 'עורכי סעיפים', role: 'עורך סעיף', Icon: PenLine,
      desc: 'יכולים לערוך את הסעיף שבעבורו ניתנה ההרשאה, כשהפקודה ״בהכנה״.' },
    { label: 'מאשרי סעיף', short: 'מאשרי סעיף', role: 'מאשר סעיף', Icon: UserCheck,
      desc: 'יכולים לאשר את הסעיף שבעבורו ניתנה ההרשאה, כשהפקודה ״בהכנה״. אישור כולל גם הרשאת עריכה לסעיף.' },
  ];
  const ALL_IDX = -1;
  const REQUESTS_IDX = PERMISSIONS.length;

  const [activeIdx, setActiveIdx] = useState(initialTab);
  const [grants, setGrants]       = useState<Grant[]>(SAVED_GRANTS);
  const [removed, setRemoved]     = useState<Set<string>>(new Set());
  const [unexcluded, setUnexcluded] = useState<Set<string>>(new Set());
  const initialKeys = useRef(new Set(SAVED_GRANTS.map(grantKey))).current;
  const [allView, setAllView]     = useState<'person' | 'perm'>('person');
  const [typeView, setTypeView]   = useState<'flat' | 'source'>('flat');
  const [listQ, setListQ]         = useState('');
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [selMode, setSelMode]     = useState(false);
  const [selected, setSelected]   = useState<Set<string>>(new Set());
  const [addOpen, setAddOpen]     = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<{ title: string; note: string; cta: string; items: { key: string; kind: ViaKind; label: string; sub: string }[]; grants: Grant[] } | null>(null);
  const [focusClause, setFocusClause]   = useState<string>(PERM_CLAUSES[0].id);
  const [checkedClauses, setCheckedClauses] = useState<string[]>([]);

  const [requests, setRequests]             = useState<PermRequest[]>(PERM_REQUESTS_DATA);
  const [reqTab, setReqTab]                 = useState<'pending'|'handled'>('pending');
  const [reqSearch, setReqSearch]           = useState('');
  const [rejectingId, setRejectingId]       = useState<string|null>(null);
  const [rejectText, setRejectText]         = useState('');
  const pendingCount = requests.filter(r => r.status === 'pending').length;

  const isAll      = activeIdx === ALL_IDX;
  const isRequests = activeIdx === REQUESTS_IDX;
  const isClauseMode = activeIdx === 3 || activeIdx === 4;
  const isTypeTab  = activeIdx >= 0 && activeIdx < PERMISSIONS.length && !isClauseMode;

  const isExcl = (g: Grant) => !!g.excluded && !unexcluded.has(grantKey(g));   // saved removal, still in effect
  const live   = (g: Grant) => !removed.has(grantKey(g)) && !isExcl(g);
  const isNew  = (g: Grant) => !initialKeys.has(grantKey(g));
  const permGrants  = (idx: number) => grants.filter(g => g.perm === idx);
  const peopleCount = (idx: number) => new Set((idx === ALL_IDX ? grants : permGrants(idx)).filter(live).map(g => g.person.id)).size;
  const rolesOf = (personId: string) =>
    PERMISSIONS.map((p, i) => ({ i, role: p.role })).filter(({ i }) => grants.some(g => g.perm === i && g.person.id === personId && live(g)));

  // first clause of the active tab that has people, so the tree opens on something useful
  useEffect(() => {
    setSelMode(false); setSelected(new Set()); setCheckedClauses([]); setListQ('');
    if (activeIdx === 3 || activeIdx === 4) {
      const withPeople = PERM_CLAUSES.find(c => grants.some(g => g.perm === activeIdx && g.clause === c.id && !isExcl(g)));
      setFocusClause((withPeople ?? PERM_CLAUSES[0]).id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx]);
  useEffect(() => { setSelected(new Set()); }, [allView, typeView, listQ, selMode]);

  /* ── removal: the single place that decides what a removal does ──
     Pending until "אישור". Grants added in this session are dropped outright; saved grants are marked.
     Removing a person anywhere (one permission, one group, the whole document) removes them from the
     whole document: every permission, every source. Restoring brings all of it back.
     You cannot remove yourself from "ניהול פקודה".
     (Blacklist rules from the upcoming spec belong here.) */
  const personGrants = (input: Grant[]) => {
    const ids = new Set(input.map(g => g.person.id));
    return grants.filter(g => ids.has(g.person.id));
  };
  const removeGrants = (input: Grant[]) => {
    let gs = personGrants(input).filter(g => !isSelfLocked(g) && (live(g) || (g.excluded && unexcluded.has(grantKey(g)))));
    const back = gs.filter(g => g.excluded && unexcluded.has(grantKey(g))).map(grantKey);
    if (back.length) setUnexcluded(p => { const n = new Set(p); back.forEach(k => n.delete(k)); return n; });
    gs = gs.filter(g => !g.excluded);
    const fresh = new Set(gs.filter(isNew).map(grantKey));
    if (fresh.size) setGrants(p => p.filter(g => !fresh.has(grantKey(g))));
    const existing = gs.filter(g => !isNew(g)).map(grantKey);
    if (existing.length) setRemoved(p => { const n = new Set(p); existing.forEach(k => n.add(k)); return n; });
  };
  const restoreGrants = (input: Grant[]) => {
    const gs = personGrants(input).filter(g => removed.has(grantKey(g)) || isExcl(g));
    setRemoved(p => { const n = new Set(p); gs.forEach(g => n.delete(grantKey(g))); return n; });
    const ex = gs.filter(g => g.excluded).map(grantKey);
    if (ex.length) setUnexcluded(p => { const n = new Set(p); ex.forEach(k => n.add(k)); return n; });
  };
  /** remove a person from the whole document (every permission, every source) */

  const addFromBasket = (items: BasketItem[], clauses: string[]) => {
    const scopes = isClauseMode ? clauses : [undefined];
    const next: Grant[] = [];
    items.forEach(b => b.people.forEach(person => scopes.forEach(clause => {
      const via = b.via.kind === 'direct' ? DIRECT_VIA : b.via;
      next.push({ perm: activeIdx, person, via, clause });
    })));
    // re-adding something marked for removal (or excluded earlier) just un-marks it
    restoreGrants(grants.filter(g => next.some(n => grantKey(n) === grantKey(g))));
    setGrants(p => {
      const keys = new Set(p.map(grantKey));
      return [...p, ...next.filter(g => !keys.has(grantKey(g)))];
    });
    setAddOpen(false);
  };

  const dirty = grants.some(isNew) || removed.size > 0 || unexcluded.size > 0;
  const scopeGrants = isAll ? grants : permGrants(activeIdx);
  const tabAdded   = scopeGrants.filter(g => isNew(g) || (g.excluded && unexcluded.has(grantKey(g)))).length;
  const tabRemoved = scopeGrants.filter(g => removed.has(grantKey(g))).length;
  const requestClose = () => { if (dirty) setConfirmClose(true); else onClose(); };

  // "אישור": removed group members stay as excluded; whole removed groups and direct grants are dropped
  const commit = () => {
    const next = grants.flatMap(g => {
      const k = grantKey(g);
      if (removed.has(k)) return isGroupVia(g.via) ? [{ ...g, excluded: true }] : [];
      if (g.excluded && unexcluded.has(k)) return [{ ...g, excluded: false }];
      return [g];
    });
    const groupKey = (g: Grant) => `${g.perm}|${viaKey(g.via)}|${g.clause ?? ''}`;
    const fullyExcluded = new Set([...new Set(next.filter(g => isGroupVia(g.via)).map(groupKey))]
      .filter(k => next.filter(g => groupKey(g) === k).every(g => g.excluded)));
    SAVED_GRANTS = next.filter(g => !fullyExcluded.has(groupKey(g)));
    onClose();
  };

  /* ── permission requests ── */
  const requestVia: Via = { kind: 'request', id: 'request', label: 'בקשת הרשאה' };
  const approveRequests = (ids: string[]) => {
    const toApprove = requests.filter(r => ids.includes(r.id) && r.status === 'pending');
    if (!toApprove.length) return;
    // requests are always for "צפייה לאחר הפצה" (PERMISSIONS[0])
    setGrants(prev => [...prev, ...toApprove.map(r => ({ perm: 0, person: r.user, via: requestVia }))
      .filter(g => !prev.some(x => grantKey(x) === grantKey(g)))]);
    setRequests(prev => prev.map(r => ids.includes(r.id) && r.status === 'pending'
      ? { ...r, status: 'approved', handledBy: 'אני', handledAt: 'עכשיו' } : r));
  };
  const rejectRequests = (ids: string[], why = '') => {
    setRequests(prev => prev.map(r => ids.includes(r.id) && r.status === 'pending'
      ? { ...r, status: 'rejected', handledBy: 'אני', handledAt: 'עכשיו', rejectReason: why.trim() || undefined } : r));
    setRejectingId(null); setRejectText('');
  };
  const undoRequest = (id: string) => {
    const r = requests.find(x => x.id === id);
    if (!r) return;
    if (r.status === 'approved') setGrants(prev => prev.filter(g => !(g.perm === 0 && g.via.kind === 'request' && g.person.id === r.user.id)));
    setRequests(prev => prev.map(x => x.id === id ? { ...x, status: 'pending', handledBy: undefined, handledAt: undefined, rejectReason: undefined } : x));
  };

  /* ── Requests panel (unchanged) ── */
  const renderRequestsPanel = () => {
    const q = reqSearch.trim();
    const inTab = requests.filter(r => reqTab === 'pending' ? r.status === 'pending' : r.status !== 'pending');
    const visible = inTab
      .filter(r => !q || r.user.name.includes(q) || r.user.idNumber.includes(q));
    const handledCount = requests.length - pendingCount;

    return (
      <div className="flex-1 flex flex-col min-w-0" dir="rtl">
        {/* tabs + search */}
        <div className="px-5 pt-1 flex items-end justify-between gap-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex gap-5">
            {([['pending', 'ממתינות לטיפול', pendingCount], ['handled', 'טופלו', handledCount]] as const).map(([val, label, count]) => (
              <button key={val} onClick={() => { setReqTab(val); setRejectingId(null); }}
                className={`pb-2.5 pt-2 text-sm font-semibold relative whitespace-nowrap transition-colors flex items-center gap-1.5 ${reqTab === val ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}>
                {label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${reqTab === val ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-500'}`}>{count}</span>
                {reqTab === val && <span className="absolute bottom-0 right-0 left-0 h-0.5 rounded-full bg-gray-900" />}
              </button>
            ))}
          </div>
          <div className="relative w-64 mb-2">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input type="text" value={reqSearch} onChange={e => setReqSearch(e.target.value)}
              placeholder="חיפוש מבקש לפי שם או ת.ז..." dir="rtl"
              className="w-full pr-9 pl-3 py-2 border border-gray-200 rounded-xl text-xs text-right focus:outline-none focus:border-[#1B3A6B] bg-white transition-colors" />
          </div>
        </div>

        {/* list */}
        <div className="flex-1 overflow-y-auto px-5 py-3 flex flex-col gap-2.5">
          {visible.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
              <Inbox className="w-10 h-10 text-gray-200 mb-3" />
              <p className="text-sm font-medium text-gray-500">{reqTab === 'pending' ? 'אין בקשות ממתינות' : 'אין בקשות שטופלו'}</p>
              <p className="text-xs text-gray-400 mt-1">
                {q ? 'נסה לשנות את החיפוש' : reqTab === 'pending' ? 'בקשות חדשות שיוגשו דרך ״בקשת הרשאה״ יופיעו כאן' : ''}
              </p>
            </div>
          ) : visible.map(r => {
            const isPending = r.status === 'pending';
            return (
              <div key={r.id}
                className={`rounded-2xl border bg-white transition-colors border-gray-100 hover:border-gray-200`}>
                <div className="flex items-start gap-3 p-3.5">
                  {/* main */}
                  <div className="flex-1 min-w-0">
                    {/* name + role */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-gray-900">{r.user.name}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-md font-medium"
                        style={{ background: '#1B3A6B0d', color: '#1B3A6B' }}>{r.role}</span>
                    </div>
                    {/* id · org · phone */}
                    <div className="flex items-center gap-2 flex-wrap mt-1 text-[11px] text-gray-400">
                      <span className="tabular-nums">ת.ז. {r.user.idNumber}</span>
                      <span className="text-gray-300">·</span>
                      <span>{r.user.environment}</span>
                      {r.user.subLabel && <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-gray-100 text-gray-500">{r.user.subLabel}</span>}
                      <span className="text-gray-300">·</span>
                      <span className="flex items-center gap-1 text-gray-500">
                        <Phone className="w-3 h-3" />
                        <span dir="ltr" className="tabular-nums">{r.phone}</span>
                      </span>
                    </div>

                    {/* reason */}
                    <div className="mt-2.5 bg-gray-50 rounded-xl px-3 py-2 border-r-2 border-gray-200">
                      <p className="text-[10px] font-semibold text-gray-400 mb-0.5">סיבת הבקשה</p>
                      <p className="text-xs text-gray-600 leading-relaxed">{r.reason}</p>
                    </div>

                    {/* handled info */}
                    {!isPending && (
                      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-400 flex-wrap">
                        {r.status === 'approved'
                          ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          : <XCircle className="w-3.5 h-3.5 text-red-400" />}
                        <span>{r.status === 'approved' ? 'אושרה' : 'נדחתה'} ע״י {r.handledBy} · {r.handledAt}</span>
                        {r.rejectReason && <span className="text-gray-500">— ״{r.rejectReason}״</span>}
                      </div>
                    )}

                    {/* inline reject form */}
                    {rejectingId === r.id && (
                      <div className="mt-2.5 rounded-xl border border-red-100 bg-red-50/30 p-2.5">
                        <textarea value={rejectText} onChange={e => setRejectText(e.target.value)} autoFocus rows={2}
                          placeholder="סיבת הדחייה (אופציונלי) — תישלח למבקש/ת"
                          className="w-full text-xs px-2.5 py-2 rounded-lg border border-gray-200 bg-white resize-none focus:outline-none focus:border-red-300 text-right" />
                        <div className="flex justify-end gap-2 mt-2">
                          <button onClick={() => { setRejectingId(null); setRejectText(''); }}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-gray-500 hover:bg-white transition-colors">ביטול</button>
                          <button onClick={() => rejectRequests([r.id], rejectText)}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white bg-red-500 hover:bg-red-600 transition-colors">דחיית הבקשה</button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* side: date + actions */}
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <span className="flex items-center gap-1 text-[11px] text-gray-400 whitespace-nowrap">
                      <Clock className="w-3 h-3" />{r.date}
                    </span>
                    {isPending ? (
                      rejectingId !== r.id && (
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => { setRejectingId(r.id); setRejectText(''); }}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 text-gray-600 hover:border-red-200 hover:text-red-600 hover:bg-red-50/40 transition-colors">
                            דחייה
                          </button>
                          <button onClick={() => approveRequests([r.id])}
                            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white hover:opacity-90 transition-colors disabled:opacity-40 flex items-center gap-1"
                            style={{ background: '#1B3A6B' }}>
                            <Check className="w-3.5 h-3.5" />
                            אישור
                          </button>
                        </div>
                      )
                    ) : (
                      <button onClick={() => undoRequest(r.id)}
                        className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-gray-600 transition-colors">
                        <Undo2 className="w-3 h-3" />
                        החזר לממתינות
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };


  /* ── rows ── */
  type Row = { key: string; person: PermUser; clause?: string; grants: Grant[] };
  const q = listQ.trim();
  const matches = (g: Grant) => !q || g.person.name.includes(q) || g.person.idNumber.includes(q) || g.via.label.includes(q);
  const toRows = (gs: Grant[], prefix = '', byClause = isClauseMode): Row[] => {
    const m = new Map<string, Row>();
    gs.forEach(g => {
      const k = `${prefix}${g.person.id}|${byClause ? g.clause ?? '' : ''}`;
      const r = m.get(k) ?? { key: k, person: g.person, clause: byClause ? g.clause : undefined, grants: [] };
      r.grants.push(g); m.set(k, r);
    });
    return [...m.values()];
  };
  type Group = { id: string; title: string; via?: Via; icon?: LucideIcon; gs: Grant[]; rows: Row[]; removable: boolean; perm?: number; sub?: Group[] };
  const VIA_ORDER: ViaKind[] = ['direct', 'request', 'miraz', 'hamal', 'list', 'doc', 'excel'];
  const groupByVia = (gs: Grant[], prefix: string, byClause: boolean): Group[] => {
    const m = new Map<string, { via: Via; gs: Grant[] }>();
    gs.forEach(g => { const k = viaKey(g.via); const e = m.get(k) ?? { via: g.via, gs: [] }; e.gs.push(g); m.set(k, e); });
    return [...m.entries()].sort((a, b) => VIA_ORDER.indexOf(a[1].via.kind) - VIA_ORDER.indexOf(b[1].via.kind))
      .map(([k, { via, gs: vgs }]) => ({ id: `${prefix}${k}`, title: via.kind === 'direct' ? 'ישיר (נוסף ידנית)' : via.label, via, gs: vgs,
        rows: toRows(vgs, `${prefix}${k}#`, byClause), removable: via.kind !== 'direct' }));
  };

  // list model for the current tab/view (rows are the selectable units)
  const model: { flat?: Row[]; groups?: Group[] } = (() => {
    if (isAll && allView === 'person') {
      const gs = grants.filter(g => !isExcl(g) && matches(g));
      const byPerson = new Map<string, Row>();
      gs.forEach(g => { const r = byPerson.get(g.person.id) ?? { key: `p#${g.person.id}`, person: g.person, grants: [] }; r.grants.push(g); byPerson.set(g.person.id, r); });
      return { flat: [...byPerson.values()] };
    }
    if (isAll) {
      return { groups: PERMISSIONS.map((P, i) => {
        const gs = permGrants(i).filter(matches);
        const byClause = i === 3 || i === 4;
        const sub = groupByVia(gs, `perm${i}-`, byClause);
        return { id: `perm${i}`, title: P.label, icon: P.Icon, gs, rows: sub.flatMap(s => s.rows), removable: false, perm: i, sub };
      }).filter(g => g.gs.length) };
    }
    if (isTypeTab) {
      const gs = permGrants(activeIdx).filter(matches);
      if (typeView === 'flat') return { flat: toRows(gs.filter(g => !isExcl(g))) };
      return { groups: groupByVia(gs, 'src-', false) };
    }
    return {};
  })();
  const allRows = model.flat ?? (model.groups ?? []).flatMap(g => g.rows);
  const selRows = allRows.filter(r => selected.has(r.key) && r.grants.some(live));
  const selState = (rows: Row[]): 'on' | 'off' | 'mixed' => {
    const n = rows.filter(r => selected.has(r.key)).length;
    return n === 0 ? 'off' : n === rows.length ? 'on' : 'mixed';
  };
  const setRowsSelected = (rows: Row[], on: boolean) =>
    setSelected(p => { const n = new Set(p); rows.forEach(r => on ? n.add(r.key) : n.delete(r.key)); return n; });
  const lockedRow = (r: Row) => r.grants.length > 0 && r.grants.every(isSelfLocked);
  // already-removed rows and locked rows (yourself in ניהול פקודה) can't be selected for removal
  const selectableRows = (rows: Row[]) => rows.filter(r => !lockedRow(r) && r.grants.some(live) && !(isAll && allView === 'person' && r.person.id === ME.id));

  const SelBox = ({ state, onToggle, label, disabled }: { state: 'on' | 'off' | 'mixed'; onToggle: () => void; label: string; disabled?: boolean }) => (
    <button type="button" role="checkbox" aria-checked={state === 'mixed' ? 'mixed' : state === 'on'} aria-label={label} disabled={disabled}
      onClick={e => { e.stopPropagation(); onToggle(); }}
      className={`w-4 h-4 rounded border-[1.5px] flex items-center justify-center flex-shrink-0 transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${state === 'off' ? 'border-gray-300 bg-white hover:border-[#1B3A6B]' : 'bg-[#1B3A6B] border-[#1B3A6B]'}`}>
      {state === 'on' && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
      {state === 'mixed' && <span className="w-2 h-[2px] rounded bg-white" />}
    </button>
  );
  const LockedTrash = () => (
    <span className="group/lock relative flex items-center justify-center p-1 text-gray-200 cursor-not-allowed" aria-label="אי אפשר להסיר את עצמך מניהול הפקודה">
      <Trash2 className="w-3.5 h-3.5" />
      <span className="pointer-events-none absolute top-full left-0 mt-1 px-2 py-1 rounded-md bg-gray-900 text-white text-[11px] whitespace-nowrap shadow-lg opacity-0 group-hover/lock:opacity-100 transition-opacity z-30">אי אפשר להסיר את עצמך מניהול הפקודה</span>
    </span>
  );

  type Cols = { clause?: boolean; via?: boolean; roles?: boolean };
  const gridOf = (c: Cols) => [selMode ? '18px' : null, c.clause ? '150px' : null, '1fr', '96px', '76px', c.via ? '180px' : null, c.roles ? '230px' : null, '32px'].filter(Boolean).join(' ');

  const RowLine = ({ row, cols, indent, onRemove }: { row: Row; cols: Cols; indent?: boolean; onRemove?: (r: Row) => void }) => {
    const savedOut = row.grants.every(isExcl);
    const allRemoved = !savedOut && row.grants.every(g => removed.has(grantKey(g)) || isExcl(g) || isSelfLocked(g)) && row.grants.some(g => removed.has(grantKey(g)));
    const broughtBack = row.grants.some(g => g.excluded && unexcluded.has(grantKey(g)));
    const allNew = row.grants.every(isNew) || broughtBack;
    const out = savedOut || allRemoved;
    const shown = out ? row.grants : row.grants.filter(live);
    const vias = [...new Map((shown.length ? shown : row.grants).map(g => [viaKey(g.via), g.via])).values()];
    const isMe = row.person.id === ME.id;
    const locked = lockedRow(row) || (isAll && allView === 'person' && isMe);
    const canSelect = selectableRows([row]).length > 0;
    const isSel = selected.has(row.key);
    const bar = allRemoved ? CHANGE.removed.bar : allNew ? CHANGE.added.bar : null;
    const muted = out ? 'text-gray-300 line-through decoration-gray-300' : '';
    const roles = cols.roles ? rolesOf(row.person.id) : [];
    return (
      <div className={`relative grid items-center px-4 py-2.5 transition-colors ${isSel ? 'bg-[#EEF4FF]' : 'hover:bg-gray-50'} ${selMode && canSelect ? 'cursor-pointer' : ''}`}
        onClick={selMode && canSelect ? () => setRowsSelected([row], !isSel) : undefined}
        style={{ gridTemplateColumns: gridOf(cols), columnGap: 8, borderBottom: '1px solid #f5f5f5' }}>
        {bar && <span className="absolute right-0 top-1.5 bottom-1.5 w-[3px] rounded-l-full" style={{ background: bar }} />}
        {selMode && <SelBox state={isSel ? 'on' : 'off'} disabled={!canSelect} onToggle={() => setRowsSelected([row], !isSel)} label={`בחירת ${row.person.name}`} />}
        {cols.clause && (
          <span className="min-w-0"><span className="inline-block max-w-full truncate text-[11px] font-semibold text-[#1B3A6B] bg-[#F6F8FC] border border-[#E3E9F4] px-1.5 py-0.5 rounded-md">{clauseLabel(row.clause)}</span></span>
        )}
        <span className={`flex items-center gap-1.5 min-w-0 ${indent ? 'pr-8' : ''}`}>
          <span className={`text-xs font-medium truncate ${out ? muted : 'text-gray-800'}`}>{row.person.name}</span>
          {isMe && <span className="flex-shrink-0 px-1.5 py-px rounded text-[10px] font-semibold bg-[#EEF4FF] text-[#1B3A6B]">אני</span>}
          {allRemoved && <span className="flex-shrink-0 px-1.5 py-px rounded text-[10px] font-medium" style={{ background: CHANGE.removed.bg, color: CHANGE.removed.fg }}>{isAll && allView === 'person' ? 'יוסר מהמסמך' : 'יוסר'}</span>}
          {savedOut && <span className="flex-shrink-0 px-1.5 py-px rounded text-[10px] font-medium bg-gray-100 text-gray-500">הוסר</span>}
        </span>
        <span className={`text-center text-xs tabular-nums ${out ? muted : 'text-gray-600'}`}>{row.person.idNumber || '—'}</span>
        <span className={`text-center text-xs truncate ${out ? muted : 'text-gray-600'}`}>{row.person.environment || '—'}</span>
        {cols.via && (
          <span className={`flex items-center gap-1.5 min-w-0 ${out ? 'opacity-50' : ''}`}>
            <ViaTile kind={vias[0].kind} size={22} />
            <span className="text-[11px] text-gray-600 truncate">{vias[0].label}</span>
            {vias.length > 1 && (
              <span className="flex-shrink-0 text-[10px] font-semibold text-gray-500 bg-gray-100 rounded px-1" title={vias.slice(1).map(v => v.label).join(', ')}>+{vias.length - 1}</span>
            )}
          </span>
        )}
        {cols.roles && (
          <span className={`flex flex-wrap gap-1 min-w-0 ${out ? 'opacity-50' : ''}`}>
            {(roles.length ? roles : out ? [...new Set(row.grants.map(g => g.perm))].map(i => ({ i, role: PERMISSIONS[i].role })) : []).map(r => (
              <span key={r.i} className="text-[10.5px] px-1.5 py-0.5 rounded-full whitespace-nowrap bg-gray-100 text-gray-600">{r.role}</span>
            ))}
          </span>
        )}
        {selMode ? <span /> : out ? (
          <button type="button" onClick={e => { e.stopPropagation(); restoreGrants(row.grants); }} title={savedOut ? 'החזרה' : 'ביטול הסרה'} aria-label={savedOut ? 'החזרה' : 'ביטול הסרה'}
            className="flex items-center justify-center p-1 rounded text-gray-400 hover:text-[#1B3A6B] transition-colors"><RotateCcw className="w-3.5 h-3.5" /></button>
        ) : locked ? <LockedTrash /> : (
          <button type="button" onClick={e => { e.stopPropagation(); onRemove ? onRemove(row) : removeGrants(row.grants.filter(live)); }} title="הסרה" aria-label="הסרה"
            className="flex items-center justify-center p-1 rounded text-gray-400 hover:text-[#1B3A6B] transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
        )}
      </div>
    );
  };

  const HeaderRow = ({ cols }: { cols: Cols }) => {
    const rows = selectableRows(allRows);
    const st = selState(rows);
    return (
      <div className="sticky top-0 z-10 grid items-center px-4 py-2 text-[10px] font-semibold text-gray-500 select-none" style={{ background: '#EBEBEB', gridTemplateColumns: gridOf(cols), columnGap: 8 }}>
        {selMode && <SelBox state={st} onToggle={() => setRowsSelected(rows, st !== 'on')} label="בחירת הכל" />}
        {cols.clause && <span>סעיף</span>}
        <span>שם</span><span className="text-center">תעודת זהות</span><span className="text-center">ארגון</span>
        {cols.via && <span>מקור</span>}
        {cols.roles && <span>הרשאות במסמך</span>}
        <span />
      </div>
    );
  };

  const GroupHeader = ({ g, level = 0, onRemove }: { g: Group; level?: 0 | 1; onRemove?: (g: Group) => void }) => {
    const open = !collapsed.has(g.id);
    const rows = selectableRows(g.rows);
    const st = selState(rows);
    const people = new Set(g.gs.filter(live).map(x => x.person.id)).size;
    const outCount = new Set(g.gs.filter(isExcl).map(x => x.person.id)).size;
    const allRemoved = g.gs.length > 0 && g.gs.every(x => removed.has(grantKey(x)) || isExcl(x)) && g.gs.some(x => removed.has(grantKey(x)));
    const allNew = g.gs.length > 0 && g.gs.every(isNew);
    const bar = allRemoved ? CHANGE.removed.bar : allNew ? CHANGE.added.bar : null;
    const Icon = g.icon;
    return (
      <div className={`relative flex items-center gap-2 py-2.5 border-b border-gray-100 cursor-pointer select-none ${level === 0 ? 'px-4 bg-[#F7F9FC]' : 'pl-4 pr-10 bg-[#FBFCFE]'}`}
        onClick={() => setCollapsed(p => { const n = new Set(p); n.has(g.id) ? n.delete(g.id) : n.add(g.id); return n; })}>
        {bar && <span className="absolute right-0 top-1.5 bottom-1.5 w-[3px] rounded-l-full" style={{ background: bar }} />}
        {selMode && <SelBox state={st} disabled={!rows.length} onToggle={() => setRowsSelected(rows, st !== 'on')} label={`בחירת ${g.title}`} />}
        <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${open ? '' : 'rotate-90'}`} />
        {g.via ? <ViaTile kind={g.via.kind} size={level === 0 ? 22 : 20} />
          : Icon && <span className="w-6 h-6 rounded-[7px] bg-[#EEF4FF] text-[#1B3A6B] flex items-center justify-center"><Icon className="w-3.5 h-3.5" /></span>}
        <span className={`text-xs font-semibold ${allRemoved ? 'text-gray-400 line-through' : 'text-gray-800'}`}>{g.title}</span>
        <span className="text-[11px] text-gray-500">· {people} אנשים</span>
        {outCount > 0 && <span className="text-[11px] text-gray-400">· {outCount === 1 ? 'אחד הוסר' : `${outCount} הוסרו`}</span>}
        <span className="flex-1" />
        {!selMode && g.removable && (allRemoved ? (
          <button type="button" onClick={e => { e.stopPropagation(); restoreGrants(g.gs); }} title="ביטול הסרה" aria-label="ביטול הסרה"
            className="p-1 rounded text-gray-400 hover:text-[#1B3A6B] transition-colors"><RotateCcw className="w-3.5 h-3.5" /></button>
        ) : (
          <button type="button" onClick={e => { e.stopPropagation(); onRemove ? onRemove(g) : removeGrants(g.gs.filter(live)); }} title="הסרת כל הקבוצה" aria-label="הסרת כל הקבוצה"
            className="p-1 rounded text-gray-400 hover:text-[#1B3A6B] transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
        ))}
      </div>
    );
  };

  /* ── confirmations (only in "כל ההרשאות") ── */
  const askRemovePeople = (rows: Row[]) => {
    const ids = rows.map(r => r.person.id).filter(id => id !== ME.id);
    if (!ids.length) return;
    setConfirmRemove({
      title: ids.length === 1 ? `להסיר את ${rows.find(r => r.person.id === ids[0])!.person.name} מהמסמך?` : `להסיר ${ids.length} אנשים מהמסמך?`,
      note: 'כל ההרשאות שלהם במסמך יוסרו, מכל המקורות. אם הגיעו דרך קבוצה, הם יוסרו ממנה רק במסמך הזה.',
      cta: 'הסרה מהמסמך',
      items: rows.filter(r => r.person.id !== ME.id).map(r => ({ key: r.key, kind: 'direct' as ViaKind, label: r.person.name, sub: r.person.idNumber })),
      grants: grants.filter(g => ids.includes(g.person.id) && live(g)),
    });
  };
  const askRemovePermItems = (rows: Row[]) => {
    // whole source groups collapse into one line; the rest are listed per person
    const items: { key: string; kind: ViaKind; label: string; sub: string }[] = [];
    const used = new Set<string>();
    (model.groups ?? []).forEach(pg => (pg.sub ?? []).forEach(sg => {
      const sr = selectableRows(sg.rows);
      if (sr.length && sr.every(r => rows.some(x => x.key === r.key)) && sg.removable) {
        sr.forEach(r => used.add(r.key));
        items.push({ key: sg.id, kind: sg.via!.kind, label: sg.title, sub: `${new Set(sg.gs.filter(live).map(x => x.person.id)).size} אנשים` });
      }
    }));
    rows.filter(r => !used.has(r.key)).forEach(r => {
      if (!items.some(i => i.label === r.person.name)) items.push({ key: r.key, kind: 'direct', label: r.person.name, sub: r.person.idNumber });
    });
    const gs = rows.flatMap(r => r.grants.filter(live));
    if (!gs.length) return;
    setConfirmRemove({ title: 'להסיר את מה שנבחר?', note: 'כל מי שברשימה יוסר מהמסמך כולו ויאבד את כל ההרשאות שלו בו, גם אם יש לו אותן דרך מקור אחר.', cta: 'הסרה', items, grants: gs });
  };
  const doConfirmRemove = () => {
    if (!confirmRemove) return;
    removeGrants(confirmRemove.grants);
    setConfirmRemove(null); setSelected(new Set()); setSelMode(false);
  };

  /* ── renderers ── */
  const EmptyState = ({ text, sub }: { text: string; sub?: string }) => (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16">
      <Users className="w-10 h-10 text-gray-200 mb-3" />
      <p className="text-sm text-gray-500">{text}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );

  const renderAll = () => {
    if (!allRows.length) return <EmptyState text={q ? 'לא נמצאו תוצאות' : 'עדיין אין הרשאות במסמך'} />;
    if (allView === 'person') {
      const cols: Cols = { via: true, roles: true };
      return (
        <div className="flex-1 overflow-y-auto">
          <HeaderRow cols={cols} />
          {(model.flat ?? []).map(r => <RowLine key={r.key} row={r} cols={cols} onRemove={row => askRemovePeople([row])} />)}
        </div>
      );
    }
    return (
      <div className="flex-1 overflow-y-auto">
        <HeaderRow cols={{}} />
        {(model.groups ?? []).map(pg => {
          const clauseCols: Cols = { clause: pg.perm === 3 || pg.perm === 4 };
          return (
            <div key={pg.id}>
              <GroupHeader g={pg} />
              {!collapsed.has(pg.id) && (pg.sub ?? []).map(sg => (
                <div key={sg.id}>
                  <GroupHeader g={sg} level={1} onRemove={g => askRemovePermItems(g.rows)} />
                  {!collapsed.has(sg.id) && sg.rows.map(r => <RowLine key={r.key} row={r} cols={clauseCols} indent onRemove={row => askRemovePermItems([row])} />)}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    );
  };

  const renderType = () => {
    if (!allRows.length) {
      const P = PERMISSIONS[activeIdx];
      return <EmptyState text={q ? 'לא נמצאו תוצאות' : `עדיין אין הרשאות ${P.label}`} sub={q ? undefined : 'לחץ על ״הוספה״ כדי להוסיף אנשים, קבוצות או רשימות'} />;
    }
    if (typeView === 'flat') {
      const cols: Cols = { via: true };
      return (
        <div className="flex-1 overflow-y-auto">
          <HeaderRow cols={cols} />
          {(model.flat ?? []).map(r => <RowLine key={r.key} row={r} cols={cols} />)}
        </div>
      );
    }
    return (
      <div className="flex-1 overflow-y-auto">
        <HeaderRow cols={{}} />
        {(model.groups ?? []).map(g => (
          <div key={g.id}>
            <GroupHeader g={g} />
            {!collapsed.has(g.id) && g.rows.map(r => <RowLine key={r.key} row={r} cols={{}} indent />)}
          </div>
        ))}
      </div>
    );
  };

  /* ── section editors / approvers: tree on the side ── */
  const clauseGrants = (cid: string) => permGrants(activeIdx).filter(g => g.clause === cid && !isExcl(g));
  const clausePeople = (cid: string) => new Set(clauseGrants(cid).filter(live).map(g => g.person.id)).size;
  const toggleClauses = (ids: string[], on: boolean) =>
    setCheckedClauses(p => on ? [...new Set([...p, ...ids])] : p.filter(x => !ids.includes(x)));
  const orderedChecked = PERM_CLAUSES.filter(c => checkedClauses.includes(c.id)).map(c => c.id);
  const roleNoun = activeIdx === 4 ? 'מאשרים' : 'עורכים';

  const ClauseRows = ({ cid, indent }: { cid: string; indent?: boolean }) => {
    const rows = toRows(clauseGrants(cid).filter(matches), `cl-${cid}#`, true);
    if (!rows.length) return <div className={`py-3 text-[11.5px] text-gray-400 border-b border-gray-100 ${indent ? 'pr-12' : 'px-5'}`}>{q ? 'לא נמצאו תוצאות בסעיף הזה' : `עדיין אין ${roleNoun} בסעיף הזה`}</div>;
    return <>{rows.map(r => <RowLine key={r.key} row={r} cols={{ via: true }} indent={indent} />)}</>;
  };

  const renderClauseTab = () => {
    const focus = PERM_CLAUSES.find(c => c.id === focusClause) ?? PERM_CLAUSES[0];
    const withPeople = PERM_CLAUSES.filter(c => clausePeople(c.id) > 0).length;
    return (
      <div className="flex-1 flex min-h-0">
        {/* tree */}
        <div className="w-[330px] flex-shrink-0 border-l border-gray-100 bg-[#FBFCFE] flex flex-col min-h-0">
          <div className={`flex items-center justify-between gap-2 px-4 py-2.5 border-b text-[11.5px] flex-shrink-0 ${checkedClauses.length ? 'bg-[#F8FAFF] border-[#E3E9F4] text-[#41598a]' : 'border-gray-100 text-gray-500'}`}>
            {checkedClauses.length ? (
              <>
                <span>{checkedClauses.length === 1 ? 'סעיף אחד מסומן' : `${checkedClauses.length} סעיפים מסומנים`}</span>
                <button type="button" onClick={() => setCheckedClauses([])} className="flex items-center gap-1 font-semibold text-[#1B3A6B] hover:underline"><X className="w-3 h-3" />ניקוי</button>
              </>
            ) : (
              <span className="flex items-center gap-1.5"><ListChecks className="w-3.5 h-3.5 text-[#1B3A6B]/70" />סמנו כמה סעיפים כדי להוסיף לכולם יחד · {withPeople} מתוך {PERM_CLAUSES.length} עם {roleNoun}</span>
            )}
          </div>
          <div className="flex-1 overflow-y-auto py-1.5">
            {PERM_DOC_STRUCTURE.map(ch => {
              const ids = PERM_CLAUSES.filter(c => c.chapter === ch.title).map(c => c.id);
              const n = ids.filter(id => checkedClauses.includes(id)).length;
              const st = n === 0 ? 'off' : n === ids.length ? 'on' : 'mixed';
              return (
                <div key={ch.id}>
                  <div className="flex items-center gap-2 px-4 pt-3 pb-1 text-xs font-bold text-[#1B3A6B]">
                    <SelBox state={st} onToggle={() => toggleClauses(ids, st !== 'on')} label={`סימון ${ch.title}`} />
                    {ch.title}<span className="flex-1 h-px bg-gray-100" />
                  </div>
                  {PERM_CLAUSES.filter(c => c.chapter === ch.title).map(c => {
                    const cnt = clausePeople(c.id);
                    const on = checkedClauses.includes(c.id);
                    const isFocus = !checkedClauses.length && c.id === focus.id;
                    return (
                      <div key={c.id} onClick={() => setFocusClause(c.id)}
                        className={`relative grid items-center gap-2 py-1.5 pl-4 cursor-pointer transition-colors ${on || isFocus ? 'bg-[#EEF4FF]' : 'hover:bg-gray-50'}`}
                        style={{ gridTemplateColumns: '16px 8px 34px 1fr auto', paddingRight: c.depth ? 36 : 16 }}>
                        {c.depth === 1 && <span className="absolute top-0 bottom-0 w-px bg-gray-200" style={{ right: 24 }} />}
                        <SelBox state={on ? 'on' : 'off'} onToggle={() => toggleClauses([c.id], !on)} label={`סימון ${c.label}`} />
                        <span className={`w-[7px] h-[7px] rounded-full ${cnt ? 'bg-[#1B3A6B]' : 'bg-gray-300'}`} />
                        <span className={`text-xs font-bold tabular-nums ${cnt ? 'text-[#1B3A6B]' : 'text-gray-400'}`}>{c.num}</span>
                        <span className={`text-xs truncate ${cnt ? (c.depth ? 'text-gray-800' : 'font-semibold text-gray-800') : 'text-gray-400'}`}>{c.title}</span>
                        <span className="text-[11px] text-gray-500 tabular-nums">{cnt || ''}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* people */}
        <div className="flex-1 flex flex-col min-w-0">
          {checkedClauses.length ? (
            <>
              <div className="px-5 py-3 border-b border-gray-100 flex-shrink-0">
                <p className="text-sm font-bold text-gray-900">{checkedClauses.length} סעיפים נבחרו
                  <span className="font-normal text-gray-500 text-xs"> · {orderedChecked.reduce((a, id) => a + clausePeople(id), 0)} {roleNoun} כיום</span></p>
              </div>
              <div className="flex-1 overflow-y-auto">
                <HeaderRow cols={{ via: true }} />
                {orderedChecked.map(id => {
                  const c = PERM_CLAUSES.find(x => x.id === id)!;
                  const gid = `clg-${id}`;
                  const open = !collapsed.has(gid);
                  return (
                    <div key={id}>
                      <div className="flex items-center gap-2 px-5 py-2.5 bg-[#F7F9FC] border-b border-gray-100 cursor-pointer select-none"
                        onClick={() => setCollapsed(p => { const n = new Set(p); n.has(gid) ? n.delete(gid) : n.add(gid); return n; })}>
                        <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${open ? '' : 'rotate-90'}`} />
                        <span className="text-xs font-bold text-[#1B3A6B] tabular-nums">{c.num}</span>
                        <span className="text-xs font-semibold text-gray-800">{c.title}</span>
                        <span className="text-[11px] text-gray-400">{c.path}</span>
                        <span className="text-[11px] text-gray-500">· {clausePeople(id) ? `${clausePeople(id)} ${roleNoun}` : `אין ${roleNoun}`}</span>
                      </div>
                      {open && <ClauseRows cid={id} indent />}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="px-5 py-3 border-b border-gray-100 flex-shrink-0">
                <p className="text-[11px] text-gray-500">{focus.path}</p>
                <p className="text-sm font-bold text-gray-900"><span className="text-[#1B3A6B] tabular-nums">{focus.num}</span> {focus.title}
                  <span className="font-normal text-gray-500 text-xs"> · {clausePeople(focus.id) ? `${clausePeople(focus.id)} ${roleNoun}` : `אין ${roleNoun}`}</span></p>
              </div>
              {clauseGrants(focus.id).length ? (
                <div className="flex-1 overflow-y-auto">
                  <HeaderRow cols={{ via: true }} />
                  <ClauseRows cid={focus.id} />
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center px-6">
                  <PenLine className="w-9 h-9 text-gray-200" />
                  <p className="text-sm text-gray-500">אין {roleNoun} לסעיף הזה</p>
                  <button type="button" onClick={() => setAddOpen(true)}
                    className="flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors">
                    <Plus className="w-3.5 h-3.5" />הוספת {roleNoun} ל־{focus.num}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  /* ── header actions ── */
  const P = isAll || isRequests ? null : PERMISSIONS[activeIdx];
  const headerTitle = isAll ? 'כל ההרשאות במסמך' : P?.label ?? '';
  const headerDesc = isAll
    ? (allView === 'person' ? 'כל מי שיש לו הרשאה כלשהי במסמך. הסרה כאן מסירה את האדם מהמסמך כולו.' : 'כל ההרשאות במסמך, מקובצות לפי סוג ואז לפי מקור.')
    : P?.desc ?? '';
  const headerCount = isClauseMode
    ? `${peopleCount(activeIdx)} אנשים · ${PERM_CLAUSES.filter(c => clausePeople(c.id) > 0).length} סעיפים`
    : `${peopleCount(isAll ? ALL_IDX : activeIdx)} אנשים`;
  const focusNum = (PERM_CLAUSES.find(c => c.id === focusClause) ?? PERM_CLAUSES[0]).num;
  const addLabel = isClauseMode ? (checkedClauses.length > 1 ? `הוספה ל־${checkedClauses.length} סעיפים` : `הוספה ל־${checkedClauses[0] ? PERM_CLAUSES.find(c => c.id === checkedClauses[0])!.num : focusNum}`) : 'הוספה';
  const addClauses = isClauseMode ? (checkedClauses.length ? orderedChecked : [focusClause]) : [];

  const Seg = ({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { key: string; label: string; Icon: LucideIcon }[] }) => (
    <div className="inline-flex bg-gray-100 rounded-[10px] p-[3px] gap-0.5">
      {options.map(o => (
        <button key={o.key} type="button" onClick={() => onChange(o.key)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors ${value === o.key ? 'bg-white text-[#1B3A6B] font-semibold shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <o.Icon className="w-3 h-3" />{o.label}
        </button>
      ))}
    </div>
  );

  const removeSelected = () => {
    if (isAll) { allView === 'person' ? askRemovePeople(selRows) : askRemovePermItems(selRows); return; }
    removeGrants(selRows.flatMap(r => r.grants.filter(live)));
    setSelected(new Set()); setSelMode(false);
  };

  const RailItem = ({ idx, Icon, label, count, badge }: { idx: number; Icon: LucideIcon; label: string; count: number; badge?: boolean }) => {
    const active = idx === activeIdx;
    return (
      <button type="button" onClick={() => setActiveIdx(idx)} title={label}
        className={`flex flex-col items-center gap-1 px-1 py-2 rounded-xl transition-colors ${active ? 'bg-white shadow-sm' : 'hover:bg-white/70'}`}>
        <span className={`relative w-8 h-8 rounded-[10px] flex items-center justify-center ${active ? 'bg-[#EEF4FF] text-[#1B3A6B]' : 'text-gray-400'}`}>
          <Icon className="w-4 h-4" />
          {(count > 0 || !badge) && (
            <span className={`absolute -top-1.5 -left-2 min-w-[16px] h-4 px-1 rounded-full text-[9.5px] font-bold flex items-center justify-center ${active || badge ? 'bg-[#1B3A6B] text-white' : 'bg-gray-200 text-gray-600'}`}>{count}</span>
          )}
        </span>
        <span className={`text-[10.5px] leading-tight text-center ${active ? 'font-bold text-gray-900' : 'font-medium text-gray-500'}`}>{label}</span>
      </button>
    );
  };

  return (<>
    <div className="fixed inset-0 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.45)', zIndex: 99999 }}
      onClick={requestClose}>
      <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col" dir="rtl"
        style={{ width: 1200, height: 660, maxWidth: '96vw', maxHeight: '92vh' }}
        onClick={e => e.stopPropagation()}>
        {/* header */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100 flex-shrink-0">
          <h2 className="text-sm font-semibold text-gray-900">הרשאות מסמך</h2>
          <button onClick={requestClose} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors" aria-label="סגירה">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* rail */}
          <nav className="w-[96px] flex-shrink-0 border-l border-gray-100 bg-gray-50/60 flex flex-col gap-0.5 p-1.5 overflow-y-auto">
            <RailItem idx={ALL_IDX} Icon={LayoutGrid} label="כל ההרשאות" count={peopleCount(ALL_IDX)} />
            <div className="h-px bg-gray-200 mx-3 my-1" />
            {PERMISSIONS.map((perm, i) => <RailItem key={i} idx={i} Icon={perm.Icon} label={perm.short} count={peopleCount(i)} />)}
            <div className="h-px bg-gray-200 mx-3 my-1" />
            <RailItem idx={REQUESTS_IDX} Icon={Inbox} label="בקשות הרשאה" count={pendingCount} badge />
          </nav>

          {isRequests ? renderRequestsPanel() : (
            <div className="relative flex-1 flex flex-col min-w-0">
              {/* list header */}
              <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-gray-100 bg-gray-50/50 flex-shrink-0">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{headerTitle} <span className="font-normal text-gray-500">({headerCount})</span></p>
                  <p className="text-[11px] text-gray-500 mt-0.5 truncate">{headerDesc}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {isAll && <Seg value={allView} onChange={v => setAllView(v as 'person' | 'perm')} options={[{ key: 'person', label: 'לפי אדם', Icon: List }, { key: 'perm', label: 'לפי הרשאה', Icon: LayoutGrid }]} />}
                  {isTypeTab && <Seg value={typeView} onChange={v => setTypeView(v as 'flat' | 'source')} options={[{ key: 'flat', label: 'כל האנשים', Icon: List }, { key: 'source', label: 'לפי מקור', Icon: Layers }]} />}
                  <div className="relative">
                    <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                    <input type="text" value={listQ} onChange={e => setListQ(e.target.value)} placeholder="חיפוש..." dir="rtl"
                      className="w-40 pr-8 pl-2 py-1.5 border border-gray-200 rounded-xl text-xs text-right focus:outline-none focus:border-[#1B3A6B] bg-white transition-colors" />
                  </div>
                  {!isClauseMode && (
                    <div className="relative">
                      <button type="button" title="ייצוא" aria-label="ייצוא" onClick={() => setExportMenuOpen(o => !o)}
                        className="p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"><Download className="w-4 h-4" /></button>
                      {exportMenuOpen && (
                        <>
                          <div className="fixed inset-0 z-30" onClick={() => setExportMenuOpen(false)} />
                          <div className="absolute top-full left-0 mt-1 z-40 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden min-w-[130px]">
                            <button type="button" onClick={() => setExportMenuOpen(false)} className="w-full flex items-center gap-2.5 px-3 py-2.5 hover:bg-gray-50 transition-colors text-right">
                              <FileEdit className="w-3.5 h-3.5 text-[#2B579A] flex-shrink-0" /><span className="text-xs font-medium text-gray-700">ייצוא ל-Word</span>
                            </button>
                            <div className="h-px bg-gray-100 mx-2" />
                            <button type="button" onClick={() => setExportMenuOpen(false)} className="w-full flex items-center gap-2.5 px-3 py-2.5 hover:bg-gray-50 transition-colors text-right">
                              <FileText className="w-3.5 h-3.5 text-[#1D6F42] flex-shrink-0" /><span className="text-xs font-medium text-gray-700">ייצוא ל-Excel</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                  {!isClauseMode && (
                    <button type="button" onClick={() => setSelMode(m => !m)} aria-pressed={selMode}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${selMode ? 'bg-[#EEF4FF] text-[#1B3A6B] hover:bg-[#E2ECFF]' : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}`}>
                      {selMode ? <X className="w-3.5 h-3.5" /> : <ListChecks className="w-3.5 h-3.5" />}
                      {selMode ? 'ביטול' : 'בחירה'}
                    </button>
                  )}
                  {selMode ? (
                    <button type="button" disabled={selRows.length === 0} onClick={removeSelected}
                      className="flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#1B3A6B] text-white hover:bg-[#152e54] transition-colors disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed">
                      <Trash2 className="w-3.5 h-3.5" />הסרה{selRows.length > 0 ? ` (${selRows.length})` : ''}
                    </button>
                  ) : !isAll && (
                    <button type="button" onClick={() => setAddOpen(true)}
                      className="flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#1B3A6B] text-white hover:bg-[#152e54] transition-colors whitespace-nowrap">
                      <Plus className="w-3.5 h-3.5" />{addLabel}
                    </button>
                  )}
                </div>
              </div>
              {(tabAdded > 0 || tabRemoved > 0) && (
                <div className="flex items-center gap-1.5 px-5 py-2 border-b border-gray-100 text-[11px] text-gray-500 flex-shrink-0">
                  שינויים שלא נשמרו:
                  {tabAdded > 0 && <span className="px-1.5 py-0.5 rounded-md font-semibold" style={{ background: CHANGE.added.bg, color: CHANGE.added.fg }}>{tabAdded} נוספו</span>}
                  {tabRemoved > 0 && <span className="px-1.5 py-0.5 rounded-md font-semibold" style={{ background: CHANGE.removed.bg, color: CHANGE.removed.fg }}>{tabRemoved} יוסרו</span>}
                </div>
              )}
              {isAll ? renderAll() : isClauseMode ? renderClauseTab() : renderType()}
            </div>
          )}
        </div>

        {/* footer */}
        <div className="border-t border-gray-100 px-6 py-3 flex items-center justify-between flex-shrink-0">
          <button onClick={requestClose} className="px-2 py-2 rounded-xl text-sm text-gray-400 hover:text-gray-600 transition-colors">ביטול</button>
          <div className="flex items-center gap-3">
            {dirty && <span className="flex items-center gap-1.5 text-xs text-amber-700"><span className="w-1.5 h-1.5 rounded-full bg-amber-500" />שינויים שלא נשמרו</span>}
            <button onClick={commit} className="px-6 py-2 rounded-xl text-sm font-semibold text-white transition-colors hover:opacity-90" style={{ background: '#1B3A6B' }}>
              אישור
            </button>
          </div>
        </div>

        {addOpen && P && (
          <AddPermissionsDialog
            permLabel={P.label}
            clauseMode={isClauseMode}
            initialClauses={addClauses}
            isGranted={id => permGrants(activeIdx).some(g => g.person.id === id && live(g))}
            onAdd={addFromBasket}
            onClose={() => setAddOpen(false)}
          />
        )}

        {confirmRemove && (
          <div className="absolute inset-0 bg-gray-900/30 flex items-center justify-center z-[60]" onClick={() => setConfirmRemove(null)}>
            <div className="bg-white rounded-2xl shadow-2xl p-5 w-[420px] flex flex-col gap-3" onClick={e => e.stopPropagation()}>
              <p className="font-bold text-gray-900">{confirmRemove.title}</p>
              <p className="text-sm text-gray-500 leading-relaxed">{confirmRemove.note}</p>
              <div className="border border-gray-100 rounded-xl max-h-56 overflow-y-auto">
                {confirmRemove.items.map(it => (
                  <div key={it.key} className="flex items-center gap-2.5 px-3 py-2 border-b border-gray-50 last:border-0">
                    <ViaTile kind={it.kind} size={20} />
                    <span className="flex-1 min-w-0 text-xs font-medium text-gray-800 truncate">{it.label}</span>
                    <span className="text-[11px] text-gray-400 tabular-nums whitespace-nowrap">{it.sub}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between mt-1">
                <button type="button" onClick={() => setConfirmRemove(null)} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors">ביטול</button>
                <button type="button" onClick={doConfirmRemove} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors hover:opacity-90" style={{ background: '#A23B3B' }}>
                  <Trash2 className="w-3.5 h-3.5" />{confirmRemove.cta}
                </button>
              </div>
            </div>
          </div>
        )}

        {confirmClose && (
          <div className="absolute inset-0 bg-gray-900/30 flex items-center justify-center z-[60]">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-[360px] flex flex-col gap-3">
              <p className="font-bold text-gray-900">לצאת בלי לשמור?</p>
              <p className="text-sm text-gray-500 leading-relaxed">יש שינויים בהרשאות שעדיין לא נשמרו. אם תצא עכשיו, הם לא יישמרו.</p>
              <div className="flex items-center justify-between mt-2">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors">יציאה בלי שמירה</button>
                <button type="button" onClick={() => setConfirmClose(false)} className="px-4 py-2 bg-[#1B3A6B] text-white rounded-xl text-sm font-medium hover:bg-[#152e54] transition-colors">חזרה לעריכה</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  </>);
}
