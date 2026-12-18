// Line Landscape: a pen-plotter landscape from a seed that draws itself, then morphs into the next seed
import { createScope } from 'animejs';
import type { Mount } from '@/types.ts';
import { createControls } from './controls.ts';
import { attachPointer, createParallax } from './input.ts';
import { createMotion, startFlap } from './motion.ts';
import { TODS, type Tod } from './palette.ts';
import { buildScene } from './scene.ts';
import { generate } from './terrain.ts';
import './style.css';

const el$ = (tag: string, cls: string, parent?: Element): HTMLElement => {
  const node = document.createElement(tag);
  node.className = cls;
  parent?.append(node);
  return node;
};

// A seed's own time of day: seed mod 4, so every new landscape also shifts the palette.
const todOf = (seed: number): Tod => TODS[seed % 4]!;
// The preview's script visits all four times of day.
const SCRIPT = [1204, 3317, 2106, 4871, 6552, 7013];

const mount: Mount = (el, { preview }) => {
  // Setup: stage with the drawing and its plate caption, bar below in the full view.
  const root = el$('div', preview ? 'll ll-preview' : 'll');
  root.tabIndex = preview ? -1 : 0;
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', 'Line landscape plotter');
  const stage = el$('div', 'll-stage', root);
  let seed = SCRIPT[0]!;
  let tod: Tod = todOf(seed);
  let land = generate(seed, tod);
  const scene = buildScene(land);
  stage.append(scene.svg);
  const plate = el$('div', 'll-plate', stage);
  const seedEl = el$('span', 'll-seed', plate);
  const todEl = el$('span', 'll-tod', plate);
  el.append(root);

  const motion = createMotion(scene, { root, seed: seedEl, tod: todEl });
  const scope = createScope({ root });
  let parallax: ReturnType<typeof createParallax> | undefined;
  scope.add(() => {
    startFlap(scene);
    parallax = createParallax(scene.layers);
  });

  const timers = new Set<number>();
  const later = (fn: () => void, ms: number): void => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  let controls: ReturnType<typeof createControls> | undefined;
  let detach: (() => void) | undefined;
  const history: { seed: number; tod: Tod }[] = [];
  const show = (nextSeed: number, nextTod: Tod, ms?: number): void => {
    seed = nextSeed;
    tod = nextTod;
    land = generate(seed, tod);
    controls?.setTod(tod);
    motion.morph(land, undefined, ms);
  };
  const fresh = (): void => {
    history.push({ seed, tod });
    if (history.length > 24) history.shift();
    const next = Math.floor(Math.random() * 10000);
    show(next, todOf(next));
  };
  const back = (): void => {
    const prev = history.pop();
    if (prev) show(prev.seed, prev.tod);
  };
  const setTod = (t: Tod): void => show(seed, t, 1400);
  const replot = (): void => motion.draw(land);

  if (preview) {
    // Scripted loop: plot, hold, morph through the seeds (all four times of day), plot again.
    let step = 0;
    const next = (): void => {
      step = (step + 1) % SCRIPT.length;
      seed = SCRIPT[step]!;
      tod = todOf(seed);
      land = generate(seed, tod);
      if (step === 0) motion.draw(land, () => later(next, 1500));
      else motion.morph(land, () => later(next, 1700), 1900);
    };
    motion.draw(land, () => later(next, 1700));
  } else {
    // Buttons keep focus when pressed, so a keyboard user stays where they were.
    controls = createControls({ fresh, replot, tod: setTod });
    root.append(controls.el);
    controls.setTod(tod);
    detach = attachPointer(stage, parallax!);
    root.addEventListener('keydown', onKey);
    motion.draw(land);
  }

  function onKey(e: KeyboardEvent): void {
    // Keys that bubble up from a control button belong to the button.
    if (e.target !== root) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const digit = Number(e.key);
    if (e.key === 'n' || e.key === 'N' || e.key === 'ArrowRight' || e.key === ' ') fresh();
    else if (e.key === 'ArrowLeft' || e.key === 'Backspace') back();
    else if (e.key === 'r' || e.key === 'R') replot();
    else if (digit >= 1 && digit <= 4) setTod(TODS[digit - 1]!);
    else return;
    e.preventDefault();
  }

  return () => {
    for (const id of timers) clearTimeout(id);
    timers.clear();
    root.removeEventListener('keydown', onKey);
    detach?.();
    motion.stop();
    scope.revert();
    root.remove();
  };
};

export default mount;
