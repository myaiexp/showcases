// The choreography: the plotter pass, the morph to a new landscape, flapping wings and idle drift
import { animate, createTimeline, svg, utils } from 'animejs';
import { paletteVars } from './palette.ts';
import { paintPaths, type Scene } from './scene.ts';
import type { Landscape } from './terrain.ts';

export interface Refs {
  root: HTMLElement;
  seed: HTMLElement;
  tod: HTMLElement;
}

type Morph = ReturnType<typeof svg.morphTo>;

export const seedText = (n: number): string => `N\u00BA ${String(Math.round(n)).padStart(4, '0')}`;

export interface Motion {
  /** Snap to a landscape with nothing drawn yet, then plot it back to front. */
  draw(land: Landscape, onDone?: () => void): void;
  /** Morph the ridges, sun, lake, birds and palette into another landscape. */
  morph(land: Landscape, onDone?: () => void, ms?: number): void;
  stop(): void;
}

export const createMotion = (scene: Scene, refs: Refs): Motion => {
  const counter = { n: 0 };
  let current: ReturnType<typeof createTimeline> | undefined;
  // One channel for every transition: starting a new one cancels the last, so nothing piles up.
  const begin = (onDone?: () => void): ReturnType<typeof createTimeline> => {
    current?.cancel();
    const tl = createTimeline({ onComplete: () => onDone?.() });
    current = tl;
    return tl;
  };

  const place = (land: Landscape): void => {
    utils.set(refs.root, paletteVars(land.palette));
    utils.set(scene.sun, { translateX: land.sun.x, translateY: land.sun.y, scale: land.sun.scale });
    scene.birds.forEach((b, i) => utils.set(b, { translateX: land.birds[i]!.x, translateY: land.birds[i]!.y }));
    counter.n = land.seed;
    refs.seed.textContent = seedText(land.seed);
    refs.tod.textContent = land.tod;
  };

  const draw = (land: Landscape, onDone?: () => void): void => {
    const tl = begin(onDone);
    paintPaths(scene, land, 'el');
    paintPaths(scene, land, 'tgt');
    place(land);
    for (const s of scene.strokes) s.draw = '0 0';
    utils.set(scene.fills, { opacity: 0 });
    utils.set(scene.disc, { opacity: 0 });

    tl.add(scene.disc, { opacity: [0, 1], duration: 500, ease: 'outQuad' }, 0);
    tl.add(scene.fills, {
      opacity: [0, 1],
      delay: (_el?: unknown, i = 0) => 500 + scene.fillRank[i]! * 480,
      duration: 260,
      ease: 'linear',
    }, 0);
    tl.add(scene.strokes, {
      draw: ['0 0', '0 1'],
      delay: (_el?: unknown, i = 0) => scene.at[i]!,
      duration: (_el?: unknown, i = 0) => scene.dur[i]!,
      ease: 'inOutQuad',
    }, 0);
    tl.add(refs.seed, { opacity: [0, 1], duration: 900, ease: 'outQuad' }, 0);
  };

  const morph = (land: Landscape, onDone?: () => void, ms = 2000): void => {
    // A morph may interrupt the plotter pass: finish the pen work first.
    for (const s of scene.strokes) s.draw = '0 1';
    utils.set(scene.fills, { opacity: 1 });
    utils.set(scene.disc, { opacity: 1 });
    utils.set(refs.seed, { opacity: 1 });
    paintPaths(scene, land, 'tgt');
    const tl = begin(onDone);
    const from = counter.n;
    refs.tod.textContent = land.tod;

    tl.add(refs.root, { ...paletteVars(land.palette), duration: ms * 0.9, ease: 'inOutQuad' }, 0);
    tl.add(scene.pairs.map((p) => p.el), {
      // Same point count on both ends, so no point extrapolation (precision 0).
      d: (...a: Parameters<Morph>) => svg.morphTo(scene.pairs[a[1] ?? 0]!.tgt, 0)(...a),
      delay: (_el?: unknown, i = 0) => scene.pairs[i]!.rank * (ms * 0.06),
      duration: ms * 0.7,
      ease: 'inOutCubic',
    }, 0);
    tl.add(scene.sun, {
      translateX: land.sun.x,
      translateY: land.sun.y,
      scale: land.sun.scale,
      duration: ms * 0.85,
      ease: 'inOutQuart',
    }, ms * 0.05);
    tl.add(scene.birds, {
      translateX: (_el?: unknown, i = 0) => land.birds[i]!.x,
      translateY: (_el?: unknown, i = 0) => land.birds[i]!.y,
      delay: (_el?: unknown, i = 0) => i * 70,
      duration: ms * 0.7,
      ease: 'inOutSine',
    }, ms * 0.1);
    tl.add(counter, {
      n: [from, land.seed],
      duration: ms * 0.8,
      ease: 'outExpo',
      onUpdate: () => {
        refs.seed.textContent = seedText(counter.n);
      },
    }, 0);
  };

  return {
    draw,
    morph,
    stop: () => {
      current?.revert();
      current = undefined;
    },
  };
};

/** Forever: wings flap by morphing between two poses, slightly out of step. Call inside a scope. */
export const startFlap = (scene: Scene): void => {
  animate(scene.wings, {
    d: (...a: Parameters<Morph>) => svg.morphTo(scene.flaps[a[1] ?? 0]!, 0)(...a),
    duration: (_el?: unknown, i = 0) => 520 + i * 70,
    delay: (_el?: unknown, i = 0) => i * 130,
    alternate: true,
    loop: true,
    ease: 'inOutSine',
  });
};
