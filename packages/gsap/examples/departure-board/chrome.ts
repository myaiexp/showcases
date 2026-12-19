// Board chrome: title, flap clock, column labels and the full view's controls
import { gsap } from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import type { Live } from '../../shared/live.ts';
import { DEST_W, LABELS, REM_W, type Lang } from './data.ts';
import { DIGITS, FlapCell } from './flap.ts';
import { GATE_W, NO_W, TIME_W, type Layout } from './layout.ts';

gsap.registerPlugin(ScrambleTextPlugin);

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement, text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  parent.append(e);
  return e;
};

export interface Chrome {
  clock: FlapCell[];
  board: HTMLElement;
  /** Full view only. */
  foot?: { en: HTMLButtonElement; fi: HTMLButtonElement; hour: HTMLButtonElement };
  setLang(lang: Lang): void;
}

/** Sets the sizes the CSS reads; also used to reflow after a resize that keeps the cells. */
export function applyVars(root: HTMLElement, L: Layout): void {
  const set = (k: string, v: string): void => root.style.setProperty(k, v);
  set('--cw', `${L.cw}px`);
  set('--ch', `${L.ch}px`);
  set('--fs', `${L.fs}px`);
  set('--gap', `${L.gap}px`);
  set('--rowH', `${L.rowH}px`);
  set('--pad', `${L.pad}px`);
  set('--bw', `${L.boardW}px`);
  set('--clk', `${L.clk}px`);
  set('--strip-h', `${L.stripH}px`);
  set('--head', `${L.headH}px`);
  set('--foot', `${L.footH + 8}px`);
  const head = root.querySelector<HTMLElement>('.head');
  if (head) head.style.height = `${L.headH - 22}px`;
}

export function buildChrome(root: HTMLElement, L: Layout, preview: boolean, live: Live, lang: Lang): Chrome {
  const pitch = L.cw + 2;
  root.classList.toggle('compact', L.compact);
  applyVars(root, L);

  const head = h('div', 'head', root);
  const title = h('div', 'title', head, LABELS[lang].title);
  applyVars(root, L);
  const clockBox = h('div', 'clock', head);
  clockBox.style.setProperty('--ch', `${L.clk}px`);
  clockBox.style.setProperty('--fs', `${Math.min(L.fs, Math.floor(L.clk * 0.7))}px`);
  const clock = Array.from({ length: TIME_W }, () => new FlapCell(live, DIGITS));
  clock.forEach((c, i) => {
    if (i === 2) h('span', 'colon', clockBox, ':');
    clockBox.append(c.el);
  });

  const labels = h('div', 'labels', root);
  const widths = [TIME_W * pitch + pitch * 0.55, DEST_W * pitch, ...(L.compact ? [] : [NO_W * pitch, GATE_W * pitch]), REM_W * pitch];
  const picks = L.compact ? [0, 1, 4] : [0, 1, 2, 3, 4];
  const nodes = picks.map((p, i) => {
    const l = h('span', 'l', labels, LABELS[lang].cols[p]);
    l.style.width = `${widths[i]}px`;
    return l;
  });

  const board = h('div', 'rows', root);
  let foot: Chrome['foot'];
  let hourLabel: HTMLElement | undefined;
  if (!preview) {
    const bar = h('div', 'foot', root);
    const seg = h('div', 'seg', bar);
    const en = h('button', 'opt', seg, 'EN');
    const fi = h('button', 'opt', seg, 'SUOMI');
    const hour = h('button', 'hour', bar);
    hourLabel = h('span', '', hour, LABELS[lang].hour);
    for (const b of [en, fi, hour]) b.type = 'button';
    h('span', 'hint', bar, '↑ ↓ select    ENTER open    ESC close');
    foot = { en, fi, hour };
    en.setAttribute('aria-pressed', String(lang === 'en'));
    fi.setAttribute('aria-pressed', String(lang === 'fi'));
  }

  // Text that changes with the language is scrambled into place, one tween per label
  const swap = (node: HTMLElement, text: string, delay: number): void => {
    live.add(gsap.to(node, { duration: 0.8, delay, scrambleText: { text, chars: 'upperCase', speed: 0.7, revealDelay: 0.2 } }));
  };
  return {
    clock,
    board,
    foot,
    setLang(next) {
      swap(title, LABELS[next].title, 0);
      nodes.forEach((n, i) => swap(n, LABELS[next].cols[picks[i] as number] ?? '', 0.05 * i));
      if (hourLabel) swap(hourLabel, LABELS[next].hour, 0.1);
      foot?.en.setAttribute('aria-pressed', String(next === 'en'));
      foot?.fi.setAttribute('aria-pressed', String(next === 'fi'));
    },
  };
}
