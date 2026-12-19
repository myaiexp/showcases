// Locale Lab's audit grid: strings x languages coloured by outcome
import type { Fit } from './fit.ts';
import { LANGS, OUTCOMES, SPECS, type Lang, type Outcome } from './spec.ts';

const NOTES: Record<Outcome, string> = {
  fits: 'fits as written',
  shrunk: 'shrunk to a smaller size',
  wrapped: 'wrapped onto more lines',
  truncated: 'middle-truncated',
  clamped: 'clamped with an ellipsis',
};

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: HTMLElement, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  parent?.append(e);
  return e;
}

export class Audit {
  readonly root = el('div', 'll-audit');
  private readonly cells = new Map<string, HTMLButtonElement>();
  private readonly heads = new Map<Lang, HTMLElement>();
  private readonly stat: HTMLElement;
  private readonly legend: HTMLElement;
  private readonly grid: HTMLElement;
  private last = new Map<string, Outcome>();

  constructor(parent: HTMLElement, onPick: (lang: Lang, id: string) => void, onClose: () => void) {
    const head = el('div', 'll-audit-head', this.root);
    el('div', 'll-audit-title', head, 'Audit');
    const close = el('button', 'll-audit-close', head, 'Done');
    close.type = 'button';
    close.addEventListener('click', onClose);
    this.legend = el('div', 'll-legend', this.root);
    for (const o of OUTCOMES) {
      const item = el('span', 'll-key', this.legend);
      el('i', 'll-sw', item).dataset.o = o;
      item.append(o);
      item.title = NOTES[o];
    }
    this.grid = el('div', 'll-grid', this.root);
    el('span', 'll-corner', this.grid);
    for (const l of LANGS) this.heads.set(l.code, el('span', 'll-lang-h', this.grid, l.short));
    for (const spec of SPECS) {
      el('span', 'll-row-h', this.grid, spec.label);
      for (const l of LANGS) {
        const c = el('button', 'll-cell', this.grid);
        c.type = 'button';
        c.dataset.lang = l.code;
        c.dataset.id = spec.id;
        this.cells.set(`${l.code}|${spec.id}`, c);
      }
    }
    this.grid.addEventListener('click', (e) => {
      const c = (e.target as HTMLElement).closest<HTMLButtonElement>('.ll-cell');
      if (c) onPick(c.dataset.lang as Lang, c.dataset.id!);
    });
    this.stat = el('div', 'll-stat', this.root);
    parent.append(this.root);
  }

  /** Recolours every cell from the fits of all languages and reports how long the check took. */
  update(all: Partial<Record<Lang, Record<string, Fit>>>, ms: number): void {
    let count = 0;
    for (const l of LANGS) {
      const fits = all[l.code];
      for (const spec of SPECS) {
        const key = `${l.code}|${spec.id}`;
        if (!fits) {
          // not prepared yet: the cell stays pending
          this.cells.get(key)!.setAttribute('aria-label', `${spec.label}, ${l.name}: pending`);
          continue;
        }
        const o = fits[spec.id]!.outcome;
        count++;
        if (this.last.get(key) === o) continue;
        this.last.set(key, o);
        const c = this.cells.get(key)!;
        c.dataset.o = o;
        c.setAttribute('aria-label', `${spec.label}, ${l.name}: ${NOTES[o]}`);
      }
    }
    this.stat.textContent = `Checked ${count} labels in ${ms.toFixed(1)} ms`;
  }

  /** Marks the language the phone shows. */
  setLang(lang: Lang): void {
    for (const [code, h] of this.heads) h.classList.toggle('on', code === lang);
    for (const c of this.cells.values()) c.classList.toggle('on', c.dataset.lang === lang);
  }

  /** Row height for the grid, set by the host from the room it has. */
  setRowHeight(px: number): void {
    this.grid.style.setProperty('--rh', `${px}px`);
  }

  destroy(): void {
    this.root.remove();
  }
}
