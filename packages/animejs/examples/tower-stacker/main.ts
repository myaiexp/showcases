// Tower Stacker: a tap-timing stacking game
import { animate, createTimer, utils } from 'animejs';
import type { AnimationParams, JSAnimation } from 'animejs';
import type { Mount } from '@/types.ts';
import { collapse } from './collapse.ts';
import { createHud } from './hud.ts';
import { hueAt, HUE0 } from './palette.ts';
import { createScene, LEVEL_H, type Box } from './scene.ts';
import { judge, sizeKey, type Axis, type Slab } from './stack.ts';
import './style.css';

const REACH = 1.25; // how far a block slides either side of the tower
const TOLERANCE = 0.055; // a drop this close to centre snaps to perfect
const BASE_DEPTH = 8; // the base column runs well below the stage

type Phase = 'idle' | 'play' | 'falling';
type Stoppable = { revert(): unknown; completed?: boolean; cancelled?: boolean };

const mount: Mount = (el, { preview }) => {
  const root = document.createElement('div');
  root.className = 'ts-root';
  root.tabIndex = preview ? -1 : 0;
  el.append(root);

  // Everything that is running, so cleanup can stop it all.
  const live = new Set<Stoppable>();
  const fx = (targets: object, params: AnimationParams) => {
    // An animation that a later one fully overrides is cancelled and never fires onComplete, so prune those here.
    live.forEach((o) => (o.completed || o.cancelled) && live.delete(o));
    const a = animate(targets as never, {
      ...params,
      onComplete: (self) => {
        live.delete(a);
        params.onComplete?.(self);
      },
    });
    live.add(a);
    return a;
  };

  const scene = createScene(root);
  const hud = createHud(root, preview, fx);
  const cam = scene.cam;

  // ---- game state -------------------------------------------------------------------------
  let phase: Phase = 'idle';
  let level = 0;
  let top: Slab = { x: 0, z: 0, w: 1, d: 1 };
  let baseTop = 0;
  let combo = 0;
  let best = 0;
  let tower: Box[] = [];
  let mover: Box | null = null;
  let axis: Axis = 'x';
  let slide: JSAnimation | null = null;
  let restart: Stoppable | null = null;
  let ended = false; // the game-over card is up and the next press restarts
  const off = { o: 0 };
  const score = { v: 0 };
  let points = 0;
  let plan = { aim: 0, levels: 0, prev: 0 }; // the preview autoplayer's intent

  const base = scene.box(0);
  const drawBase = (): void => {
    Object.assign(base, { h: BASE_DEPTH + baseTop, y: baseTop - (BASE_DEPTH + baseTop) / 2 });
    scene.drawBox(base);
  };

  const topHeight = (): number => level * LEVEL_H;
  const moveCamera = (): void => {
    fx(cam, { y: scene.camFor(topHeight()), hue: hueAt(level), duration: 850, ease: 'outCubic', onUpdate: scene.drawWorld });
  };

  // The score counts up with a rounding modifier, so the readout only ever shows whole numbers.
  const setScore = (to: number): void => {
    points = to;
    fx(score, { v: to, duration: 420, ease: 'outQuad', modifier: utils.round(0), onUpdate: () => hud.setScore(score.v) });
  };

  // ---- spawning and sliding ---------------------------------------------------------------
  const halfTrip = (): number => Math.max(520, 1150 - level * 32);

  function spawn(): void {
    level += 1;
    axis = level % 2 ? 'x' : 'z';
    const m = (mover = scene.box(level));
    Object.assign(m, { ...top, y: (level - 0.5) * LEVEL_H });
    const from = Math.random() < 0.5 ? -REACH : REACH;
    off.o = from;
    syncMover();
    if (preview) planDrop(from); // before the slide exists: its first frame already calls autoplay()
    slide = fx(off, {
      o: [from, -from],
      duration: halfTrip(),
      ease: 'inOutSine',
      loop: true,
      alternate: true,
      onUpdate: () => {
        syncMover();
        autoplay();
      },
    });
    moveCamera();
  }

  function syncMover(): void {
    if (!mover) return;
    mover[axis] = top[axis] + off.o;
    scene.drawBox(mover);
  }

  // ---- the drop ---------------------------------------------------------------------------
  function drop(): void {
    if (phase !== 'play' || !mover) return;
    const m = mover;
    slide?.pause();
    if (slide) live.delete(slide);
    slide = null;
    mover = null;

    const verdict = judge(top, axis, off.o, TOLERANCE);
    if (verdict.kind === 'miss') {
      phase = 'falling';
      tower.push(m);
      gameOver();
      return;
    }

    if (verdict.kind === 'perfect') {
      m[axis] = top[axis];
      combo += 1;
      pulse(m);
      hud.flash(combo > 1 ? `Perfect x${combo}` : 'Perfect');
      if (combo % 3 === 0) {
        // a few perfects in a row regrow the block a little, with a springy overshoot
        const w = Math.min(1, m.w + 0.12);
        const d = Math.min(1, m.d + 0.12);
        fx(m, { w, d, duration: 420, ease: 'outBack', onUpdate: () => scene.drawBox(m) });
        top = { ...top, w, d }; // the animation lands on the same size the next block will copy
      }
      setScore(points + 1 + Math.min(combo, 4));
    } else {
      combo = 0;
      Object.assign(m, verdict.kept);
      const piece = scene.box(level);
      Object.assign(piece, verdict.cut, { y: m.y });
      fall(piece, Math.sign(off.o));
      setScore(points + 1);
    }
    scene.drawBox(m);
    top = { x: m.x, z: m.z, w: verdict.kind === 'perfect' ? top.w : m.w, d: verdict.kind === 'perfect' ? top.d : m.d };
    tower.push(m);
    retire();
    spawn();
  }

  /** The sliced part drops on a gravity ease, tumbles, fades, and goes back to the pool. */
  function fall(piece: Box, side: number): void {
    scene.drawBox(piece);
    const spin = axis === 'x' ? 'rz' : 'rx';
    const dir = axis === 'x' ? -side : side;
    fx(piece, {
      y: piece.y - 5,
      [spin]: dir * utils.random(70, 140),
      [axis]: piece[axis] + side * 0.5,
      o: { to: 0, ease: 'inCubic' },
      duration: 950,
      ease: 'inQuad',
      onUpdate: () => scene.drawBox(piece),
      onComplete: () => scene.free(piece),
    });
  }

  function pulse(m: Box): void {
    const r = scene.ring();
    Object.assign(r, { x: m.x, z: m.z, w: m.w, d: m.d, y: m.y + m.h / 2 + 0.01, s: 1, o: 1 });
    fx(r, { s: 1.7, o: { to: 0, ease: 'inQuad' }, duration: 650, ease: 'outCubic', onUpdate: () => scene.drawRing(r) });
  }

  /** Levels far below the camera fold into the single static base, so the DOM stays bounded. */
  function retire(): void {
    while (tower.length > scene.levelsOnScreen()) {
      scene.free(tower.shift()!);
      baseTop += LEVEL_H;
    }
    drawBase();
  }

  // ---- game over and restart --------------------------------------------------------------
  function gameOver(): void {
    best = Math.max(best, points);
    hud.setBest(best);
    const done = collapse(scene, tower, { y: baseTop, hue: HUE0 }, () => {
      tower.forEach((b) => scene.free(b));
      tower = [];
      live.delete(done);
      if (preview) {
        restart = createTimer({ duration: 250, onComplete: () => { restart = null; reset(); spawn(); phase = 'play'; } });
      } else {
        hud.showOver(points, best);
        phase = 'idle';
        ended = true;
      }
    });
    live.add(done);
  }
  function reset(): void {
    level = 0;
    top = { x: 0, z: 0, w: 1, d: 1 };
    baseTop = 0;
    combo = 0;
    cam.y = 0;
    cam.hue = HUE0;
    cam.sway = 0;
    scene.drawWorld();
    drawBase();
    points = 0;
    score.v = 0;
    hud.setScore(0);
    ended = false;
    if (preview) plan.levels = Math.round(utils.random(12, 20));
  }

  // ---- the preview's autoplayer: drops near the centre, with the odd small slip ------------
  function planDrop(from: number): void {
    const size = top[sizeKey(axis)];
    const slip = Math.random() < 0.22;
    const sign = Math.random() < 0.5 ? -1 : 1;
    if (level > plan.levels) plan.aim = sign * Math.min(REACH * 0.95, size + 0.06); // the final miss
    else plan.aim = slip ? sign * utils.random(0.07, 0.16, 3) : utils.random(-0.025, 0.025, 3);
    plan.prev = from;
  }

  function autoplay(): void {
    if (!preview || phase !== 'play' || !mover) return;
    const crossed = (plan.prev - plan.aim) * (off.o - plan.aim) <= 0 && plan.prev !== off.o;
    plan.prev = off.o;
    if (!crossed) return;
    off.o = plan.aim;
    drop();
  }

  // ---- input and lifecycle ----------------------------------------------------------------
  const press = (): void => {
    if (preview) return;
    if (ended) {
      reset();
      hud.hideCard();
      spawn();
      phase = 'play';
    } else if (phase === 'idle' && mover) {
      hud.hideCard();
      phase = 'play';
    } else drop();
  };
  const onPointer = (e: PointerEvent): void => {
    if (e.button > 0) return;
    e.preventDefault();
    root.focus({ preventScroll: true });
    press();
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.code !== 'Space' && e.code !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) press();
  };

  const ro = new ResizeObserver(() => {
    scene.layout();
    cam.y = scene.camFor(topHeight());
    scene.drawWorld();
  });
  ro.observe(el);
  scene.layout();
  reset();

  if (preview) {
    phase = 'play';
  } else {
    root.addEventListener('pointerdown', onPointer);
    root.addEventListener('keydown', onKey);
    hud.showStart();
  }
  spawn();

  return () => {
    ro.disconnect();
    root.removeEventListener('pointerdown', onPointer);
    root.removeEventListener('keydown', onKey);
    restart?.revert();
    live.forEach((a) => a.revert());
    live.clear();
    root.remove();
  };
};

export default mount;
