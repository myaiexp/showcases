// Message search: a header field over all messages, "n of m", up/down through the hits
import { crew, type Msg } from './thread.ts';

/** Indices (oldest first) of messages whose text or sender contains `query`, case-insensitively. */
export function findHits(msgs: readonly Msg[], query: string): number[] {
  const q = query.trim().toLowerCase();
  const hits: number[] = [];
  if (!q) return hits;
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i]!;
    if (m.text.toLowerCase().includes(q) || crew(m.who).name.toLowerCase() === q) hits.push(i);
  }
  return hits;
}

export type Search = { el: HTMLElement; button: HTMLButtonElement; dispose(): void };

const ICON = (d: string): string =>
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const GLASS = ICON('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>');

function btn(cls: string, label: string, html: string): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.setAttribute('aria-label', label);
  b.innerHTML = html;
  return b;
}

/** `jump` gets a hit's index in the full list (the current one); `clear` ends the search. */
export function createSearch(
  getAll: () => Msg[],
  jump: (index: number) => void,
  clear: () => void,
): Search {
  const el = document.createElement('div');
  el.className = 'search';
  el.hidden = true;
  const input = document.createElement('input');
  input.type = 'search';
  input.placeholder = `Search ${getAll().length.toLocaleString()} messages`;
  input.setAttribute('aria-label', 'Search messages');
  const count = document.createElement('span');
  count.className = 'count';
  const older = btn('step', 'Previous match', ICON('<path d="M6 15l6-6 6 6"/>'));
  const newer = btn('step', 'Next match', ICON('<path d="M6 9l6 6 6-6"/>'));
  const close = btn('step', 'Close search', ICON('<path d="M6 6l12 12M18 6L6 18"/>'));
  el.append(input, count, older, newer, close);
  const button = btn('tool', 'Search', GLASS);

  let hits: number[] = [];
  let at = -1;
  function show(): void {
    if (!input.value.trim()) count.textContent = '';
    else count.textContent = hits.length ? `${at + 1} of ${hits.length}` : 'No matches';
    if (at >= 0) jump(hits[at]!);
  }
  const onInput = (): void => {
    hits = findHits(getAll(), input.value);
    at = hits.length - 1;
    if (at < 0) clear();
    show();
  };
  const step = (d: number) => (): void => {
    if (!hits.length) return;
    at = (at + d + hits.length) % hits.length;
    show();
  };
  const stepOlder = step(-1);
  const stepNewer = step(1);
  function open(on: boolean): void {
    el.hidden = !on;
    button.hidden = on;
    if (on) input.focus();
    else {
      input.value = '';
      hits = [];
      at = -1;
      count.textContent = '';
      clear();
    }
  }
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Enter') (e.shiftKey ? stepNewer : stepOlder)();
    else if (e.key === 'Escape') open(false);
  };
  const onOpen = (): void => open(true);
  const onClose = (): void => open(false);
  input.addEventListener('input', onInput);
  input.addEventListener('keydown', onKey);
  older.addEventListener('click', stepOlder);
  newer.addEventListener('click', stepNewer);
  close.addEventListener('click', onClose);
  button.addEventListener('click', onOpen);
  return {
    el,
    button,
    dispose() {
      input.removeEventListener('input', onInput);
      input.removeEventListener('keydown', onKey);
      older.removeEventListener('click', stepOlder);
      newer.removeEventListener('click', stepNewer);
      close.removeEventListener('click', onClose);
      button.removeEventListener('click', onOpen);
    },
  };
}
