// The virtual list: native scroller, one spacer, pooled absolute rows, anchored resize and older-loading
import { Offsets } from './measure.ts';
import { paintRow } from './paint.ts';
import { makeRow, maxText, M, restyle, sizeRow, type Row } from './rows.ts';
import { crew, type Msg } from './thread.ts';

export const CHUNK = 300;

type Slot = { el: HTMLElement; bub: HTMLElement; ver: number };
type Anchor = { i: number; off: number; stick: boolean };

export type List = {
  readonly scroller: HTMLElement;
  readonly all: Msg[];
  /** Index in `all` of the first loaded message. */
  readonly from: number;
  reset(all: Msg[], from: number): void;
  append(msg: Msg, follow: boolean, smooth?: boolean): void;
  loadOlder(): number;
  jumpTo(allIndex: number): void;
  setHit(allIndex: number): void;
  setTyping(who: number | null, smooth?: boolean): void;
  scrollToBottom(smooth?: boolean): void;
  resize(): void;
  dispose(): void;
};

export function createList(host: HTMLElement): List {
  const scroller = document.createElement('div');
  scroller.className = 'scroll';
  const spacer = document.createElement('div');
  spacer.className = 'spacer';
  const typingEl = document.createElement('div');
  typingEl.className = 'typing';
  typingEl.hidden = true;
  const dots = [0, 1, 2].map(() => document.createElement('i'));
  const typingName = document.createElement('span');
  const pill = document.createElement('div');
  pill.className = 'bub dots';
  pill.append(...dots);
  typingEl.append(pill, typingName);
  spacer.append(typingEl);
  scroller.append(spacer);
  host.append(scroller);

  let all: Msg[] = [];
  let from = 0;
  let rows: Row[] = [];
  const offs = new Offsets();
  let width = 0;
  let textW = 0;
  let ver = 0;
  let hit = -1;
  let stick = true;
  let typing = false;
  let placed = false;
  let flash: Animation | null = null;
  let dotAnims: Animation[] = [];
  const bound = new Map<number, Slot>();
  const free: Slot[] = [];

  const maxTop = (): number => Math.max(0, scroller.scrollHeight - scroller.clientHeight);
  const atBottom = (): boolean => maxTop() - scroller.scrollTop < 40;

  function syncSpacer(): void {
    const total = offs.total;
    spacer.style.height = `${total + M.endPad + (typing ? M.typingH : 0)}px`;
    typingEl.style.top = `${total + 4}px`;
  }

  function release(i: number): void {
    const s = bound.get(i);
    if (!s) return;
    s.el.style.display = 'none';
    free.push(s);
    bound.delete(i);
  }

  function bind(i: number): void {
    let s = bound.get(i);
    if (!s) {
      s = free.pop();
      if (!s) {
        const el = document.createElement('div');
        s = { el, bub: el, ver: -1 };
        spacer.append(el);
      }
      bound.set(i, s);
    }
    const row = rows[i]!;
    s.bub = paintRow(s.el, row, width, textW);
    s.bub.classList.toggle('hit', from + i === hit);
    s.el.style.cssText = `top:${offs.top(i)}px;height:${row.h}px`;
    s.ver = ver;
  }

  function render(): void {
    if (!rows.length || !width) return;
    const vh = scroller.clientHeight;
    const st = scroller.scrollTop;
    const lo = offs.indexAt(st - vh);
    const hi = offs.indexAt(st + 2 * vh);
    for (const i of [...bound.keys()]) if (i < lo || i > hi) release(i);
    for (let i = lo; i <= hi; i++) if (bound.get(i)?.ver !== ver) bind(i);
  }

  function relayout(): void {
    ver++;
    offs.clear();
    for (const r of rows) {
      sizeRow(r, textW);
      offs.push(r.h);
    }
    syncSpacer();
  }

  function capture(): Anchor | null {
    if (!rows.length || !offs.total) return null;
    const i = offs.indexAt(scroller.scrollTop);
    return { i, off: scroller.scrollTop - offs.top(i), stick };
  }
  function restore(a: Anchor | null, shift = 0): void {
    if (!a) return;
    scroller.scrollTop = a.stick ? maxTop() : offs.top(a.i + shift) + a.off;
  }

  function scrollToBottom(smooth = false): void {
    stick = true;
    const top = maxTop();
    if (smooth && scroller.scrollTo) scroller.scrollTo({ top, behavior: 'smooth' });
    else scroller.scrollTop = top;
  }

  function loadOlder(): number {
    if (from === 0) return 0;
    const k = Math.min(CHUNK, from);
    const start = from - k;
    const a = capture();
    const fresh: Row[] = [];
    for (let j = start; j < from; j++) fresh.push(makeRow(all[j]!, all[j - 1]));
    const old = rows[0];
    if (old) restyle(old, all[from - 1]);
    for (const r of fresh) sizeRow(r, textW);
    if (old) sizeRow(old, textW);
    rows = fresh.concat(rows);
    from = start;
    offs.prepend(fresh.map((r) => r.h));
    if (old) offs.set(k, old.h);
    ver++;
    for (const i of [...bound.keys()]) release(i);
    syncSpacer();
    restore(a, k);
    render();
    return k;
  }

  const onScroll = (): void => {
    stick = atBottom();
    if (from > 0 && scroller.scrollTop < scroller.clientHeight) loadOlder();
    render();
  };
  scroller.addEventListener('scroll', onScroll, { passive: true });

  function setTyping(who: number | null, smooth = false): void {
    const was = typing;
    typing = who !== null;
    typingEl.hidden = !typing;
    for (const d of dotAnims) d.cancel();
    dotAnims = [];
    if (who !== null) {
      typingName.textContent = `${crew(who).name} is typing`;
      dotAnims = dots.map((d, i) =>
        d.animate(
          [
            { transform: 'translateY(0)', opacity: 0.35 },
            { transform: 'translateY(-4px)', opacity: 1, offset: 0.4 },
            { transform: 'translateY(0)', opacity: 0.35 },
          ],
          { duration: 900, iterations: Infinity, delay: i * 150 },
        ),
      );
    }
    syncSpacer();
    // Only showing the dots scrolls. Hiding them is followed in the same tick by the message's
    // append, which scrolls once to the final bottom; scrolling here first would land on the
    // shorter list's bottom, drop every row by the dots' height for a frame, then glide back.
    // Hidden on their own, the shorter spacer leaves a bottom-pinned view at the new bottom.
    if (stick && typing && !was) scrollToBottom(smooth);
  }

  function reset(next: Msg[], start: number): void {
    all = next;
    from = start;
    rows = [];
    for (let j = start; j < next.length; j++) rows.push(makeRow(next[j]!, next[j - 1]));
    for (const i of [...bound.keys()]) release(i);
    placed = false;
    hit = -1;
    resize();
  }

  function resize(): void {
    const w = scroller.clientWidth;
    if (!w || !scroller.clientHeight) return;
    if (w !== width || !placed) {
      const a = placed ? capture() : null;
      width = w;
      textW = maxText(w);
      relayout();
      if (a) restore(a);
      else {
        scrollToBottom();
        placed = true;
      }
    } else if (stick) scrollToBottom();
    render();
  }

  return {
    scroller,
    get all() {
      return all;
    },
    get from() {
      return from;
    },
    reset,
    resize,
    loadOlder,
    scrollToBottom,
    setTyping,
    append(msg, follow, smooth = false) {
      all.push(msg);
      const row = makeRow(msg, all[all.length - 2]);
      rows.push(row);
      if (width) {
        sizeRow(row, textW);
        offs.push(row.h);
        syncSpacer();
      }
      if (follow || stick) scrollToBottom(smooth);
      render();
    },
    jumpTo(allIndex) {
      while (from > allIndex) loadOlder();
      const i = allIndex - from;
      if (i < 0 || i >= rows.length || !width) return;
      stick = false;
      const room = Math.max(0, (scroller.clientHeight - offs.height(i)) / 2);
      scroller.scrollTop = Math.min(maxTop(), Math.max(0, offs.top(i) - room));
      render();
      flash?.cancel();
      flash = bound.get(i)?.bub.animate(
        [{ boxShadow: '0 0 0 0 rgba(255,196,72,0.95)' }, { boxShadow: '0 0 0 9px rgba(255,196,72,0)' }],
        { duration: 1000, easing: 'ease-out' },
      ) ?? null;
    },
    setHit(allIndex) {
      hit = allIndex;
      for (const [i, s] of bound) s.bub.classList.toggle('hit', from + i === hit);
    },
    dispose() {
      scroller.removeEventListener('scroll', onScroll);
      flash?.cancel();
      for (const d of dotAnims) d.cancel();
      scroller.remove();
    },
  };
}
