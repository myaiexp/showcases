// Kanban Board: builds the board's static shell (header, filters, tabs, columns) and returns its parts
import { COLS, TAGS, type ColId, type TagId } from './data.ts';

export interface ColRefs {
  id: ColId;
  el: HTMLElement;
  list: HTMLElement;
  count: HTMLElement;
  add: HTMLButtonElement | null;
  fold: HTMLButtonElement | null;
}

export interface Shell {
  root: HTMLElement;
  meta: HTMLElement;
  chips: Map<TagId | 'all', HTMLButtonElement>;
  tabsEl: HTMLElement;
  tabs: Map<ColId, { el: HTMLButtonElement; count: HTMLElement }>;
  scroller: HTMLElement;
  colsEl: HTMLElement;
  cols: Map<ColId, ColRefs>;
  slot: HTMLElement;
  fx: HTMLElement;
}

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, html = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag);
  n.className = cls;
  if (html) n.innerHTML = html;
  return n;
};

const PLUS = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.5v9M1.5 6h9"/></svg>';
const FOLD = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5L4 6l3.5 3.5"/></svg>';

export function buildShell(parent: HTMLElement, preview: boolean): Shell {
  const root = make('div', 'kb');
  const top = make('header', 'kb-top');
  top.append(make('div', 'kb-brand', '<b>Product launch</b><span>Sprint 14 &middot; Jan 8 to 21</span>'));
  const meta = make('span', 'kb-meta');
  top.append(meta);

  const chips = new Map<TagId | 'all', HTMLButtonElement>();
  if (!preview) {
    const bar = make('div', 'kb-chips');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Filter by tag');
    for (const t of [{ id: 'all' as const, label: 'All', hue: 0 }, ...TAGS]) {
      const b = make('button', 'kb-chip');
      b.type = 'button';
      b.textContent = t.label;
      b.dataset.filter = t.id;
      b.style.setProperty('--h', String(t.hue));
      chips.set(t.id, b);
      bar.append(b);
    }
    top.append(bar);
  }

  const tabsEl = make('nav', 'kb-tabs');
  const tabs = new Map<ColId, { el: HTMLButtonElement; count: HTMLElement }>();
  for (const c of COLS) {
    const el = make('button', 'kb-tab', `<span>${c.title}</span>`);
    el.type = 'button';
    el.dataset.tab = c.id;
    el.style.setProperty('--h', String(c.hue));
    const count = make('em', 'kb-n');
    el.append(count);
    tabs.set(c.id, { el, count });
    tabsEl.append(el);
  }

  const scroller = make('div', 'kb-board');
  const colsEl = make('div', 'kb-cols');
  const cols = new Map<ColId, ColRefs>();
  for (const c of COLS) {
    const el = make('section', 'kb-col');
    el.dataset.col = c.id;
    el.style.setProperty('--h', String(c.hue));
    el.setAttribute('aria-label', c.title);
    const head = make('div', 'kb-head', `<i class="kb-dot"></i><h3>${c.title}</h3>`);
    const count = make('em', 'kb-n');
    head.append(count);
    let add: HTMLButtonElement | null = null;
    let fold: HTMLButtonElement | null = null;
    if (!preview) {
      add = make('button', 'kb-hbtn kb-add', PLUS);
      add.type = 'button';
      add.dataset.add = c.id;
      add.setAttribute('aria-label', `Add a card to ${c.title}`);
      fold = make('button', 'kb-hbtn kb-fold', FOLD);
      fold.type = 'button';
      fold.dataset.fold = c.id;
      fold.setAttribute('aria-label', `Collapse ${c.title}`);
      head.append(add, fold);
    }
    const list = make('div', 'kb-list');
    el.append(head, list);
    colsEl.append(el);
    cols.set(c.id, { id: c.id, el, list, count, add, fold });
  }
  const slot = make('div', 'kb-slot');
  scroller.append(colsEl, slot);
  const fx = make('div', 'kb-fx');
  root.append(top, tabsEl, scroller, fx);
  parent.append(root);
  return { root, meta, chips, tabsEl, tabs, scroller, colsEl, cols, slot, fx };
}
