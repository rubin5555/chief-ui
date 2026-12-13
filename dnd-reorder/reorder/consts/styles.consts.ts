// The package's own look. Injected once as a <style> element (see useServiceStyles).
// Themeable through --rdnd-accent. Every rgba line is a fallback for browsers without color-mix().

export const STYLE_ELEMENT_ID = 'rdnd-styles';

export const REORDER_STYLES = `
.rdnd-list { display: flex; flex-direction: column; border-radius: 12px; outline: 2px solid transparent; outline-offset: 4px; transition: outline-color .15s; }
.rdnd-list.rdnd-target { outline-color: rgba(27, 58, 107, .22); outline-color: color-mix(in srgb, var(--rdnd-accent, #1B3A6B) 22%, transparent); }
.rdnd-handle { flex: none; display: inline-grid; place-items: center; width: 24px; height: 28px; padding: 0; border: 0; border-radius: 6px;
  background: transparent; color: #9CA3AF; cursor: grab; touch-action: none; }
.rdnd-handle:hover { background: #EEF1F5; color: var(--rdnd-accent, #1B3A6B); }
.rdnd-handle:focus-visible { outline: 2px solid #3B82F6; outline-offset: 1px; }
.rdnd-handle.rdnd-locked { cursor: default; background: transparent; }
.rdnd-handle.rdnd-held { cursor: grabbing; color: var(--rdnd-accent, #1B3A6B); background: #EEF1F5; }
.rdnd-slot { position: relative; }
.rdnd-slot > * { visibility: hidden; }
.rdnd-slot::after { content: ""; position: absolute; inset: 0; border-radius: 12px;
  border: 2px dashed rgba(27, 58, 107, .45); border-color: color-mix(in srgb, var(--rdnd-accent, #1B3A6B) 45%, transparent);
  background: rgba(27, 58, 107, .05); background: color-mix(in srgb, var(--rdnd-accent, #1B3A6B) 5%, transparent); }
.rdnd-lifted { cursor: grabbing; border-radius: 12px; box-shadow: 0 18px 36px -12px rgba(15, 23, 42, .35), 0 0 0 2px var(--rdnd-accent, #1B3A6B); }
body.rdnd-dragging, body.rdnd-dragging * { cursor: grabbing !important; }
/* While dragging: the page's smooth scrolling slows auto-scroll, and scroll anchoring makes it jump when an item moves above the viewport. */
html:has(body.rdnd-dragging), body.rdnd-dragging, body.rdnd-dragging * { scroll-behavior: auto !important; overflow-anchor: none !important; }
@media (prefers-reduced-motion: reduce) { .rdnd-list { transition: none; } }
`;
