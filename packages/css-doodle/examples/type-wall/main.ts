// Type wall: a line of display type whose letters are the doodle's cells; tap to knock, type to change
import type { Mount } from '@/types.ts';
import { createShowcaseStage } from '../../shared/showcase-stage.ts';
import { createControls, type Controls } from './ui.ts';
import { CARD_LINES, cellsOf, cleanLine, DEFAULT_LINE, bestFit, CHUNK, tokens, uniqueId, wallCode } from './wall.ts';
import './style.css';

interface CellClick {
  element: HTMLElement;
}

/** A spring-like drop and wobble, on `transform` so it composes with the doodle's own translate/rotate. */
function knock(el: HTMLElement, delay = 0, strength = 1): void {
  el.getAnimations().forEach((a) => a.cancel());
  const s = strength;
  const d = (el.dataset.dir = el.dataset.dir === '1' ? '-1' : '1') === '1' ? 1 : -1;
  el.animate(
    [
      { transform: 'translateY(0) rotate(0) scale(1)', offset: 0 },
      { transform: `translateY(${34 * s}%) rotate(${-14 * d * s}deg) scale(${1 + 0.18 * s}, ${1 - 0.22 * s})`, offset: 0.16 },
      { transform: `translateY(${-22 * s}%) rotate(${10 * d * s}deg) scale(${1 - 0.06 * s}, ${1 + 0.1 * s})`, offset: 0.4 },
      { transform: `translateY(${7 * s}%) rotate(${-5 * d * s}deg) scale(1)`, offset: 0.62 },
      { transform: `translateY(${-3 * s}%) rotate(${2 * d * s}deg)`, offset: 0.82 },
      { transform: 'translateY(0) rotate(0) scale(1)', offset: 1 },
    ],
    { duration: 900, delay, easing: 'cubic-bezier(.3,.6,.4,1)' },
  );
}

const mount: Mount = (el, ctx) => {
  const stage = createShowcaseStage(el, ctx);
  const { root, preview } = stage;
  root.dataset.mode = preview ? 'card' : 'full';
  const id = uniqueId();
  const state = { line: preview ? CARD_LINES[0]! : DEFAULT_LINE };

  const board = document.createElement('div');
  board.className = 'tw-board';
  root.append(board);
  const caption = document.createElement('div');
  caption.className = 'tw-caption';
  caption.textContent = 'Type wall';
  root.append(caption);

  // The doodle owns no grid: its cells are the letters of the heading, found by this mount's own id.
  const doodle = stage.doodle(wallCode(), { parent: root, inline: true, className: 'tw-doodle', attrs: { cells: cellsOf(id) } });

  let heading: HTMLElement | undefined;
  let controls: Controls | undefined;

  // The board is what is left above the panel (a flex column), so its own size is the box to fit.
  let chunk = CHUNK;
  const fit = (): { size: number; chunk: number } => {
    const w = Math.max(120, board.clientWidth - (preview ? 48 : 40)) * 0.93;
    const h = Math.max(100, board.clientHeight - (preview ? 44 : 44));
    return bestFit(state.line, w, h, preview ? 130 : 200);
  };
  const size = (): void => {
    if (!heading || !board.clientWidth) return;
    const f = fit();
    if (f.chunk !== chunk) setLine(state.line);
    else heading.style.fontSize = `${f.size}px`;
  };
  const narrow = (w: number): void => {
    root.dataset.narrow = String(w < 480);
  };
  narrow(stage.width);
  stage.onResize(narrow);
  const watch = new ResizeObserver(size);
  watch.observe(board);
  stage.onDispose(() => watch.disconnect());

  // Typed text goes in through textContent only: it never reaches the doodle's code.
  function setLine(line: string): void {
    state.line = line;
    const f = board.clientWidth ? fit() : { size: 40, chunk: CHUNK };
    chunk = f.chunk;
    const next = document.createElement('h2');
    next.id = id;
    next.className = 'tw-line';
    next.setAttribute('aria-label', line);
    for (const t of tokens(line, chunk)) {
      const w = document.createElement('span');
      w.className = t.space ? 'w sp' : 'w';
      w.textContent = t.text;
      next.append(w);
    }
    // Replacing the heading adds and removes cells: the doodle draws again by itself.
    if (heading) heading.replaceWith(next);
    else board.append(next);
    heading = next;
    next.style.fontSize = `${f.size}px`;
    controls?.sync(line);
  }

  const letters = (): HTMLElement[] => (heading ? [...heading.querySelectorAll<HTMLElement>('[cssd-split="letter"]')] : []);
  const knockAt = (target: HTMLElement): void => {
    const all = letters();
    const at = all.indexOf(target);
    if (at < 0) return;
    knock(target);
    for (const k of [1, 2]) {
      for (const j of [at - k, at + k]) if (all[j]) knock(all[j]!, k * 70, 0.5 / k);
    }
  };

  doodle.addEventListener('click:cell', (e) => knockAt((e as CustomEvent<CellClick>).detail.element), { signal: stage.signal });

  let demo = true;
  if (!preview) {
    controls = createControls(stage, root, {
      line: (raw) => {
        demo = false;
        setLine(cleanLine(raw) || DEFAULT_LINE);
      },
      preset: (p) => {
        demo = false;
        controls?.show(p);
        setLine(p);
      },
    });
    controls.show(state.line);
    const stop = (e: Event): void => {
      if (e.isTrusted) demo = false;
    };
    root.addEventListener('pointerdown', stop, { signal: stage.signal, capture: true });
    root.addEventListener('keydown', stop, { signal: stage.signal, capture: true });
  }
  setLine(state.line);

  // The pretend pointer: sweeps across the line so the letters near it swell, until a real one arrives.
  let ghost = true;
  if (!preview) root.addEventListener('pointermove', (e) => e.isTrusted && (ghost = false), { signal: stage.signal, capture: true });
  stage.frame((now) => {
    if (!ghost || !heading) return;
    const r = heading.getBoundingClientRect();
    if (!r.width) return;
    const t = now / 1000;
    heading.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: r.left + r.width * (0.5 + 0.55 * Math.sin(t * 0.7)),
        clientY: r.top + r.height * (0.5 + 0.3 * Math.sin(t * 0.43)),
      }),
    );
  });

  // The script: knock a letter now and then; change the line every few seconds.
  const lines = preview ? CARD_LINES : [...CARD_LINES, 'Make some noise', 'Hello there'];
  stage.play(async () => {
    for (let i = 1; demo; i++) {
      await stage.wait(1500);
      if (!demo) return;
      const all = letters();
      if (all.length) knockAt(all[Math.floor(Math.random() * all.length)]!);
      if (i % 3 === 0) {
        await stage.wait(900);
        if (!demo) return;
        const next = lines[(i / 3) % lines.length]!;
        controls?.show(next);
        setLine(next);
      }
    }
  });
  return stage.dispose;
};

export default mount;
