// The story column: chapter dots and arrows over a scroller of chapter cards that drives the chart
import type { ChapterCopy } from './data.ts';
import type { Box } from './layout.ts';

export interface StoryItem extends ChapterCopy {
  kicker: string;
  accent: string;
  /** Explore's card carries a button that clears the zoom. */
  reset?: boolean;
}

export interface Story {
  el: HTMLElement;
  place(box: Box, wide: boolean): void;
  active(): number;
  /** Scrolls to chapter `i`; the scroller's own scroll events (or this call) tell the chart. */
  go(i: number): void;
  step(delta: number): void;
}

function node<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function createStory(items: StoryItem[], onChange: (i: number) => void, onReset: () => void): Story {
  const el = node('div', 'rm-story');
  const nav = node('div', 'rm-nav');
  const prev = node('button', 'rm-arrow', '\u2039');
  const next = node('button', 'rm-arrow', '\u203a');
  prev.type = next.type = 'button';
  prev.setAttribute('aria-label', 'Previous chapter');
  next.setAttribute('aria-label', 'Next chapter');
  const dotsEl = node('div', 'rm-dots');
  const scroller = node('div', 'rm-scroll');
  scroller.setAttribute('role', 'region');
  scroller.setAttribute('aria-label', 'Chapters');

  const cards = items.map((it, i) => {
    const card = node('article', 'rm-card');
    card.style.setProperty('--accent', it.accent);
    const kicker = node('div', 'rm-kicker', `${i + 1} / ${items.length} \u00b7 ${it.kicker}`);
    const title = node('h2', 'rm-title', it.title);
    const body = node('p', 'rm-body', it.body);
    card.append(kicker, title, body);
    if (it.stat) {
      const stat = node('div', 'rm-stat');
      stat.append(node('b', '', it.stat.value), node('span', '', it.stat.label));
      card.append(stat);
    }
    if (it.reset) {
      const btn = node('button', 'rm-reset', 'Show all years');
      btn.type = 'button';
      btn.addEventListener('click', onReset);
      card.append(btn);
    }
    return card;
  });
  const dots = items.map((it, i) => {
    const d = node('button', 'rm-dot');
    d.type = 'button';
    d.setAttribute('aria-label', `Chapter ${i + 1}: ${it.title}`);
    d.style.setProperty('--accent', it.accent);
    d.addEventListener('click', () => go(i));
    return d;
  });
  dotsEl.append(...dots);
  nav.append(prev, dotsEl, next);
  scroller.append(...cards);
  el.append(nav, scroller);

  let active = 0;
  /** While a jump scrolls, the chapters it passes do not drive the chart. */
  let jumpTo: number | null = null;

  function setActive(i: number): void {
    if (i === active) return;
    active = i;
    paint();
    onChange(i);
  }

  function paint(): void {
    cards.forEach((c, i) => c.classList.toggle('on', i === active));
    dots.forEach((d, i) => {
      d.classList.toggle('on', i === active);
      d.classList.toggle('past', i < active);
      if (i === active) d.setAttribute('aria-current', 'step');
      else d.removeAttribute('aria-current');
    });
    prev.disabled = active === 0;
    next.disabled = active === items.length - 1;
  }

  function atScroll(): number {
    const top = scroller.scrollTop;
    if (top >= scroller.scrollHeight - scroller.clientHeight - 2) return items.length - 1;
    let found = 0;
    cards.forEach((c, i) => {
      if (c.offsetTop <= top + scroller.clientHeight * 0.35) found = i;
    });
    return found;
  }

  function go(i: number): void {
    const to = Math.max(0, Math.min(items.length - 1, i));
    const target = Math.min(cards[to]!.offsetTop, scroller.scrollHeight - scroller.clientHeight);
    jumpTo = Math.abs(scroller.scrollTop - target) < 3 ? null : target;
    setActive(to);
    if (jumpTo !== null) scroller.scrollTo({ top: target, behavior: 'smooth' });
  }

  scroller.addEventListener(
    'scroll',
    () => {
      if (jumpTo !== null) {
        if (Math.abs(scroller.scrollTop - jumpTo) < 3) jumpTo = null;
        return;
      }
      setActive(atScroll());
    },
    { passive: true },
  );
  // The reader taking over ends a jump that never arrived.
  for (const type of ['wheel', 'touchstart', 'pointerdown'] as const) scroller.addEventListener(type, () => (jumpTo = null), { passive: true });
  prev.addEventListener('click', () => go(active - 1));
  next.addEventListener('click', () => go(active + 1));
  paint();

  return {
    el,
    place(box, wide) {
      Object.assign(el.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` });
      el.classList.toggle('wide', wide);
      const h = Math.max(scroller.clientHeight, 120);
      for (const c of cards) c.style.minHeight = `${h}px`;
      jumpTo = null;
      scroller.scrollTop = cards[active]!.offsetTop;
    },
    active: () => active,
    go,
    step: (delta) => go(active + delta),
  };
}
