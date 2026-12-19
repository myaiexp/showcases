// Race Replay: the leaderboard: positions, gaps and a Flip that re-ranks the rows as the order changes
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { Live } from '../../shared/live.ts';
import { clock, distAt, gapText, MARATHON_KM, standings, timeAt, type Runner } from './data.ts';

gsap.registerPlugin(Flip);

export interface Board {
  el: HTMLElement;
  /** Re-reads positions and gaps at race time `t`; re-ranks with a Flip when the order changed. */
  update(t: number): void;
  setFollowed(n: number | null): void;
  destroy(): void;
}

interface Row {
  el: HTMLButtonElement;
  pos: HTMLElement;
  gap: HTMLElement;
  last: [string, string];
}

const span = (cls: string, text = '', parent?: HTMLElement): HTMLSpanElement => {
  const s = document.createElement('span');
  s.className = cls;
  s.textContent = text;
  parent?.append(s);
  return s;
};

export function createBoard(runners: Runner[], live: Live, onPick: (n: number) => void): Board {
  const el = document.createElement('div');
  el.className = 'board';
  const head = span('bh', '', el);
  span('', 'Positions', head);
  span('', 'Gap', head);
  const list = document.createElement('div');
  list.className = 'rows';
  el.append(list);

  const rows = new Map<number, Row>();
  for (const r of runners) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'row';
    b.dataset.n = String(r.n);
    b.setAttribute('aria-label', `Follow ${r.name}`);
    const pos = span('pos', String(r.n), b);
    const bib = span('bib', String(r.n), b);
    bib.style.background = r.color;
    const nm = span('nm', '', b);
    span('ln', r.name, nm);
    span('cc', r.code, nm);
    const gap = span('gap', '', b);
    b.addEventListener('click', () => onPick(r.n));
    list.append(b);
    rows.set(r.n, { el: b, pos, gap, last: ['', ''] });
  }

  const all = [...rows.values()].map((r) => r.el);
  let order = runners.map((r) => r.n);
  let flip: gsap.core.Timeline | null = null;

  const write = (row: Row, pos: string, gap: string): void => {
    if (row.last[0] !== pos) row.pos.textContent = row.last[0] = pos;
    if (row.last[1] !== gap) row.gap.textContent = row.last[1] = gap;
  };

  return {
    el,
    update(t) {
      const ranked = standings(runners, t);
      const lead = ranked[0]!;
      const dl = distAt(lead, t);
      const tLead = timeAt(lead, dl);
      ranked.forEach((r, i) => {
        const gap = i === 0 ? (dl >= 1 ? clock(lead.finish) : `${(dl * MARATHON_KM).toFixed(1)} km`) : gapText(timeAt(r, dl) - tLead);
        write(rows.get(r.n)!, String(i + 1), gap);
      });
      const next = ranked.map((r) => r.n);
      if (next.every((n, i) => n === order[i])) return;
      // A re-rank that lands mid-Flip finishes the running one first, so rows never jump
      if (flip?.parent) flip.progress(1);
      Flip.killFlipsOf(all);
      const state = Flip.getState(all);
      for (const n of next) list.append(rows.get(n)!.el);
      order = next;
      flip = live.add(Flip.from(state, { duration: 0.5, ease: 'power2.inOut' }));
    },
    setFollowed(n) {
      for (const [k, row] of rows) row.el.classList.toggle('is-followed', k === n);
    },
    destroy() {
      Flip.killFlipsOf(all);
      el.remove();
    },
  };
}
