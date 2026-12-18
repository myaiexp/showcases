// Deck behaviour: draggable top card, tilt, rise, throws, undo, shuffle
import { animate, createAnimatable, createDraggable, createTimeline, createTimer, spring, stagger, svg, utils } from 'animejs';
import type { AnimatableObject, AnimatableProperty, Draggable } from 'animejs';
import { pose } from './pose.ts';
import type { CardView, Metrics, Scene } from './scene.ts';

type Mover = AnimatableObject & Record<'x' | 'y' | 'scale' | 'rotate', AnimatableProperty>;
type Revertible = { revert: () => unknown; completed?: boolean; cancelled?: boolean };

interface Live extends CardView {
  drag: Draggable;
  tilt: Mover;
  rise: Mover;
  seenX: number;
  armed: boolean; // true while the card is being pulled, so it drives the card beneath
  verdict: 0 | 1 | -1;
}

export interface DeckState {
  kept: number;
  passed: number;
  left: number;
  busy: boolean;
  canUndo: boolean;
}

export const createDeck = (scene: Scene, m: Metrics, onChange: (s: DeckState) => void) => {
  const back = spring({ bounce: 0.3, duration: 760 });
  const settle = spring({ bounce: 0.22, duration: 560 });
  const running = new Set<Revertible>();
  const gone: Live[] = [];
  let order: Live[] = [];
  let busy = true;
  let dealing = false;
  let lastP = 0;

  // Keep every transient animation so the cleanup can revert whatever is still running
  const run = <T extends Revertible>(make: (done: () => void) => T): T => {
    // An animation fully overridden by a later one is cancelled and never completes: drop those too
    for (const old of running) if (old.completed || old.cancelled) running.delete(old);
    const a: T = make(() => running.delete(a));
    running.add(a);
    return a;
  };
  const go = (c: Live, axis: 'x' | 'y', to: number, ms: number, ease: unknown): void => {
    (c.drag.animate as unknown as Record<string, AnimatableProperty>)[axis === 'x' ? c.drag.xProp : c.drag.yProp]!(to, ms, ease as string);
  };
  const thr = (): number => m.cw * 0.3;
  const emit = (): void =>
    onChange({
      kept: gone.filter(c => c.verdict === 1).length,
      passed: gone.filter(c => c.verdict === -1).length,
      left: order.length,
      busy,
      canUndo: gone.length > 0 && !busy,
    });

  // Pull on the card beneath: it scales and lifts toward the top position as p goes 0 to 1
  const lift = (p: number): void => {
    const next = order[1];
    if (!next) return;
    const [p0, p1] = [pose(0, m.ch), pose(1, m.ch)];
    next.rise.y((p0.y - p1.y) * p);
    next.rise.scale(1 + (p0.scale / p1.scale - 1) * p);
  };

  // Tilt, stamps and the rise of the card beneath all follow the card's x, whoever moved it
  const follow = (c: Live): void => {
    const x = c.drag.x;
    if (x === c.seenX) return;
    c.seenX = x;
    c.tilt.rotate(utils.clamp(x / m.cw, -1.6, 1.6) * 13);
    const a = utils.clamp((Math.abs(x) - m.cw * 0.06) / (m.cw * 0.28), 0, 1);
    utils.set(c.keepStamp, { opacity: x > 0 ? a : 0, scale: 0.7 + 0.3 * (x > 0 ? a : 0) });
    utils.set(c.passStamp, { opacity: x < 0 ? a : 0, scale: 0.7 + 0.3 * (x < 0 ? a : 0) });
    if (c.armed && c === order[0]) {
      lastP = utils.clamp(Math.abs(x) / thr(), 0, 1);
      lift(lastP);
    }
  };

  const pulse = (c: Live): void => {
    run(done =>
      animate(c.halos, {
        r: (el?: unknown) => {
          const r = Number((el as Element).getAttribute('data-r'));
          return [r * 1.9, r];
        },
        delay: stagger(55),
        duration: 800,
        ease: 'outQuad',
        onComplete: done,
      }),
    );
  };

  const stack = (c: Live, i: number): void => {
    c.slot.style.zIndex = String(100 - i);
    c.drag[i === 0 ? 'enable' : 'disable']();
  };

  // Settle the cards from index `from` down into their depths, one after another
  const restack = (from: number): void => {
    order.forEach(stack);
    const slots = order.slice(from).map(c => c.slot);
    if (!slots.length) return;
    run(done =>
      animate(slots, {
        y: (_: unknown, i = 0) => pose(i + from, m.ch).y,
        scale: (_: unknown, i = 0) => pose(i + from, m.ch).scale,
        opacity: (_: unknown, i = 0) => pose(i + from, m.ch).opacity,
        ease: settle,
        delay: stagger(55),
        onComplete: done,
      }),
    );
  };

  // Throw the top card off the stage. A faster release flies further and quicker.
  const fling = (c: Live, dir: 1 | -1, vx = 1.5, vy = -0.2): void => {
    if (order[0] !== c || busy) return;
    order.shift();
    gone.push(c);
    c.armed = false;
    c.verdict = dir;
    c.slot.style.zIndex = String(200 + gone.length);
    c.drag.disable();
    const speed = Math.abs(vx);
    const ms = utils.clamp(820 - speed * 140, 380, 820);
    go(c, 'x', dir * (m.stageW / 2 + m.cw + speed * m.cw * 0.35), ms, 'out(3)');
    go(c, 'y', c.drag.y + vy * m.ch * 0.12, ms, 'out(3)');
    // The card beneath becomes the top: jump its slot up, keep it looking where the pull left it
    const next = order[0];
    if (next) {
      const [p0, p1] = [pose(0, m.ch), pose(1, m.ch)];
      const s = p0.scale / p1.scale;
      utils.set(next.slot, p0);
      next.rise.scale((1 + (s - 1) * lastP) / s, 0);
      next.rise.y((p0.y - p1.y) * (lastP - 1), 0);
      next.rise.scale(1, settle.duration, settle.ease);
      next.rise.y(0, settle.duration, settle.ease);
      pulse(next);
    }
    lastP = 0;
    restack(1);
    emit();
  };

  const release = (c: Live): void => {
    const d = c.drag;
    const v = d.velocity;
    const vx = Math.cos(d.angle) * v;
    const vy = Math.sin(d.angle) * v;
    const flick = Math.abs(vx) > 0.8 && Math.sign(vx) === Math.sign(d.x) && Math.abs(d.x) > m.cw * 0.04;
    if (Math.abs(d.x) > thr() || flick) fling(c, d.x < 0 ? -1 : 1, vx, vy);
    else {
      go(c, 'x', 0, back.duration, back.ease);
      go(c, 'y', 0, back.duration, back.ease);
    }
  };

  const live: Live[] = scene.cards.map(v => {
    const card = v.card;
    const c = {
      ...v,
      // Keep the draggable free to travel the whole stage: no container to clamp it
      drag: createDraggable(card, {
        container: [-4000, 4000, 4000, -4000],
        onGrab: () => {
          if (order[0] === c) c.armed = true;
        },
        onRelease: () => release(c),
      }),
      tilt: createAnimatable(card, { rotate: 260, ease: 'out(2)' }) as Mover,
      rise: createAnimatable(v.lift, { y: 150, scale: 150, ease: 'out(3)' }) as Mover,
      seenX: 0,
      armed: false as boolean,
      verdict: 0 as 0 | 1 | -1,
    } satisfies Live;
    utils.set([v.keepStamp, v.passStamp], { opacity: 0 });
    utils.set(v.keepStamp, { rotate: -12 });
    utils.set(v.passStamp, { rotate: 12 });
    utils.set(v.slot, { opacity: 0 });
    c.drag.disable();
    return c;
  });

  // Checked every frame: a drag, a throw, a spring-back and the preview's scripted pull all just move x
  createTimer({ onUpdate: () => live.forEach(follow) });

  const swipe = (dir: 1 | -1): void => {
    const top = order[0];
    if (top) fling(top, dir);
  };

  const undo = (): void => {
    const c = gone.pop();
    if (!c || busy) return;
    order.unshift(c);
    c.verdict = 0;
    utils.set(c.slot, pose(0, m.ch));
    restack(1);
    go(c, 'x', 0, back.duration, back.ease);
    go(c, 'y', 0, back.duration, back.ease);
    emit();
  };

  // Shuffle: every card drops back in, fans out, then collapses into a new random stack
  const deal = (onDone?: () => void): void => {
    if (dealing) return; // a second shuffle while one runs would cancel its timeline and strand `busy`
    dealing = true;
    busy = true;
    order = utils.shuffle([...live]);
    gone.length = 0;
    lastP = 0;
    const n = order.length;
    const mid = (n - 1) / 2;
    const step = Math.min(m.cw * 0.42, Math.max(6, (m.stageW - m.cw * 1.5) / (n - 1)));
    for (const c of live) {
      c.armed = false;
      c.verdict = 0;
      c.drag.reset();
      c.tilt.rotate(0, 0);
      c.rise.y(0, 0);
      c.rise.scale(1, 0);
      utils.set([c.keepStamp, c.passStamp], { opacity: 0 });
    }
    order.forEach(stack);
    order.forEach(c => c.drag.disable());
    // Dealt back in order: the new top card ends up on the right of the fan
    order.forEach(c => utils.set(c.slot, { x: 0, y: m.ch * 0.5, scale: 0.8, rotate: 0, opacity: 0 }));
    const lines = svg.createDrawable(order.flatMap(c => c.lines));
    const slots = order.map(c => c.slot);
    const fan = (i: number): number => mid - i;
    run(done =>
      createTimeline({
        onComplete: () => {
          order.forEach(stack);
          busy = false;
          dealing = false;
          pulse(order[0]!);
          done();
          emit();
          onDone?.();
        },
      })
        .add(slots, {
          x: (_: unknown, i = 0) => fan(i) * step,
          y: (_: unknown, i = 0) => -Math.abs(fan(i)) * m.ch * 0.012,
          rotate: (_: unknown, i = 0) => fan(i) * 7,
          scale: 0.9,
          opacity: 1,
          delay: stagger(70),
          ease: spring({ bounce: 0.28, duration: 700 }),
        })
        .add(lines, { draw: ['0 0', '0 1'], delay: stagger(14), duration: 900, ease: 'inOutSine' }, 0)
        .add(slots, {
          x: 0,
          y: (_: unknown, i = 0) => pose(i, m.ch).y,
          rotate: 0,
          scale: (_: unknown, i = 0) => pose(i, m.ch).scale,
          opacity: (_: unknown, i = 0) => pose(i, m.ch).opacity,
          delay: stagger(45, { from: 'last' }),
          duration: 620,
          ease: 'inOutCubic',
        }, '+=320'),
    );
    emit();
  };

  // Used by the preview: pull the top card by hand-set positions, as a finger would
  const pull = (dir: 1 | -1, t: number): void => {
    const c = order[0];
    if (!c) return;
    c.armed = true;
    c.drag.setX(dir * thr() * 1.35 * t, true);
    c.drag.setY(-m.ch * 0.05 * t, true);
  };

  const reposition = (): void => {
    if (busy) return;
    order.forEach((c, i) => utils.set(c.slot, pose(i, m.ch)));
  };

  return {
    deal,
    swipe,
    undo,
    pull,
    run,
    reposition,
    left: (): number => order.length,
    top: (): Live | undefined => order[0],
    fling,
    destroy: (): void => {
      for (const a of running) a.revert();
      running.clear();
    },
  };
};
