// Card Deck: a swipeable deck of generated star-chart cards
import { animate, createScope } from 'animejs';
import type { Mount } from '@/types.ts';
import { createDeck, type DeckState } from './deck.ts';
import { buildScene, fit, type Metrics } from './scene.ts';
import './style.css';
import './controls.css';

const mount: Mount = (el, { preview, signal }) => {
  const scene = buildScene(el, preview);
  const stage = scene.deck.parentElement!;
  const m: Metrics = { stageW: 0, cw: 0, ch: 0 };
  fit(el, scene, preview, m);

  let wasEmpty = false;
  const onChange = (s: DeckState): void => {
    scene.tally.textContent = `Kept ${s.kept} · Passed ${s.passed}`;
    scene.left.textContent = s.left ? `${s.left} in the deck` : 'Deck empty';
    const empty = s.left === 0 && !s.busy;
    if (scene.pass) scene.pass.disabled = scene.keep!.disabled = s.left === 0 || s.busy;
    if (scene.undo) scene.undo.disabled = !s.canUndo;
    if (empty !== wasEmpty) {
      wasEmpty = empty;
      stage.classList.toggle('is-empty', empty);
      deck.run(done => animate(scene.empty, { opacity: empty ? 1 : 0, duration: 500, ease: 'outQuad', onComplete: done }));
    }
  };

  // Everything long-lived (draggables, animatables) is created inside the scope, so one revert frees it
  const scope = createScope({ root: el });
  let deck!: ReturnType<typeof createDeck>;
  scope.add(() => {
    deck = createDeck(scene, m, onChange);
  });

  const timers = new Set<number>();
  const later = (ms: number, fn: () => void): void => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  const ro = new ResizeObserver(() => {
    fit(el, scene, preview, m);
    deck.reposition();
  });
  ro.observe(el);

  deck.deal(() => {
    if (preview) later(900, demo);
  });

  // Preview: a scripted swipe every couple of seconds, alternating sides, re-dealing when the deck is empty
  let side: 1 | -1 = 1;
  function demo(): void {
    const top = deck.top();
    if (!top) {
      later(1100, () => deck.deal(() => later(1000, demo)));
      return;
    }
    side = side === 1 ? -1 : 1;
    const dir = side;
    const t = { v: 0 };
    deck.run(done =>
      animate(t, {
        v: 1,
        duration: 1000,
        ease: 'inOutSine',
        onUpdate: () => deck.pull(dir, t.v),
        onComplete: () => {
          done();
          deck.fling(top, dir, 2.2, -0.4);
          later(1500, demo);
        },
      }),
    );
  }

  if (!preview) {
    const on = (target: EventTarget, type: string, fn: (e: Event) => void): void =>
      target.addEventListener(type, fn, { signal });
    if (scene.pass) on(scene.pass, 'click', () => deck.swipe(-1));
    if (scene.keep) on(scene.keep, 'click', () => deck.swipe(1));
    if (scene.undo) on(scene.undo, 'click', () => deck.undo());
    if (scene.shuffle) on(scene.shuffle, 'click', () => deck.deal());
    // The deck takes the keys only while it has focus; a click or tap on it focuses it
    el.tabIndex = 0;
    el.style.outline = 'none';
    on(el, 'pointerdown', () => el.focus({ preventScroll: true }));
    on(el, 'keydown', e => {
      const k = e as KeyboardEvent;
      const t = k.target instanceof Element ? k.target : null;
      if (k.metaKey || k.ctrlKey || k.altKey || t?.closest('input, textarea, select, [contenteditable]')) return;
      if (k.key === 'ArrowLeft') deck.swipe(-1);
      else if (k.key === 'ArrowRight') deck.swipe(1);
      else if (k.key === 'Backspace' || k.key.toLowerCase() === 'z') deck.undo();
      else return;
      k.preventDefault();
    });
  }

  return () => {
    for (const id of timers) clearTimeout(id);
    timers.clear();
    ro.disconnect();
    el.removeAttribute('tabindex');
    el.style.outline = '';
    deck.destroy();
    scope.revert();
  };
};

export default mount;
