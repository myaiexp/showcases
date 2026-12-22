// Particle Type: word transitions (PixiPlugin staggers, Physics2D shatter) and palette changes
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { Physics2DPlugin } from 'gsap/Physics2DPlugin';
import type { Live } from '../../shared/live.ts';
import { PALETTES, mix, type StyleId } from './data.ts';
import { sampleWord } from './sample.ts';
import { particleCount, type Stage } from './stage.ts';

gsap.registerPlugin(CustomEase, Physics2DPlugin);

/** Where in the word each style's stagger begins. */
const STAGGER_FROM: Record<StyleId, 'start' | 'center' | 'random' | 'edges'> = { sweep: 'start', bloom: 'center', rain: 'random', shatter: 'edges' };

// PixiPlugin resolves function values per sprite at run time; its typings only list plain values
const px = (v: object): gsap.TweenVars['pixi'] => v as gsap.TweenVars['pixi'];

export interface Motion {
  word: string;
  style: StyleId;
  palette: number;
  /** Form `word` with a transition style (the same word again replays the style). */
  go(word: string, style: StyleId, fast?: boolean): void;
  setPalette(i: number): void;
  /** The stage was resized: resample the current word and settle quickly. */
  refit(): void;
  kill(): void;
}

export function createMotion(stage: Stage, live: Live, size: () => { w: number; h: number }): Motion {
  const { dots, sprites, world } = stage;
  // Created once per mount and passed directly (ids are page-wide, so they carry the slug)
  const ease = {
    sweep: CustomEase.create('particle-type-sweep', 'M0,0 C0.4,0 0.1,1 1,1'),
    bloom: CustomEase.create('particle-type-bloom', 'M0,0 C0.1,0.6 0.3,1.25 0.62,1.08 0.8,1 0.9,1 1,1'),
    rain: CustomEase.create('particle-type-rain', 'M0,0 C0.4,0 0.55,1 0.72,1 0.8,1 0.86,0.95 0.92,0.98 0.96,1 0.98,1 1,1'),
  };
  let grid: [number, number] = [2, 2];
  // The stagger grid follows the stage shape and the pool size, so it is recomputed per transition
  const fitGrid = (): void => {
    const cols = Math.max(2, Math.ceil(Math.sqrt((sprites.length * size().w) / Math.max(1, size().h))));
    grid = [cols, Math.ceil(sprites.length / cols)];
  };
  const rnd = gsap.utils.random;

  // One handle per channel: a new transition replaces the old one, nothing piles up
  let moveTw: gsap.core.Animation | null = null;
  let tintTw: gsap.core.Animation | null = null;
  let fxTw: gsap.core.Animation | null = null;

  const colorOf = (i: number): number => {
    const d = dots[i]!;
    const p = PALETTES[m.palette]!;
    let t = gsap.utils.clamp(0, 1, d.tx / Math.max(1, size().w) + (d.phase - 0.5) * 0.3);
    if (!stage.canvas) return mix(p.a, p.b, t);
    // Canvas2D keeps a tinted copy of the texture per distinct tint: 8 steps, with the palette's
    // saturation and brightness baked in (its colour-matrix filter is skipped there)
    t = Math.round(t * 7) / 7;
    const c = mix(p.a, p.b, t);
    const lum = ((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11;
    const ch = (s: number): number => gsap.utils.clamp(0, 255, Math.round((lum + (((c >> s) & 255) - lum) * p.saturation) * p.brightness));
    return (ch(16) << 16) | (ch(8) << 8) | ch(0);
  };

  // Gives every dot a home in the new word; dots beyond the word's point count go idle
  const assign = (word: string): void => {
    const { w, h } = size();
    const { pts, step } = sampleWord(word, w, h, dots.length);
    dots.forEach((d, i) => {
      const pt = pts[i];
      d.live = !!pt;
      d.tx = pt ? pt.x : rnd(0, w);
      d.ty = pt ? pt.y : rnd(0, h);
      // the glow texture's core is ~35px: scale it so neighbours just touch; spare dots become faint dust
      d.size = pt ? (step * 1.15) / 35 : rnd(0.03, 0.07);
      d.a = pt ? 0.8 + 0.2 * d.phase : rnd(0.06, 0.16);
    });
  };

  const arrive = (style: StyleId, fast: boolean): gsap.TweenVars => ({
    pixi: px({
      x: (i: number) => dots[i]!.tx,
      y: (i: number) => dots[i]!.ty,
      scale: (i: number) => dots[i]!.size,
      alpha: (i: number) => dots[i]!.a,
      ...(stage.canvas ? {} : { tint: (i: number) => colorOf(i) }), // Canvas2D: tints are set, never tweened
    }),
    duration: fast ? 0.55 : style === 'bloom' ? 1.4 : 1.15,
    ease: style === 'bloom' ? ease.bloom : style === 'rain' ? ease.rain : ease.sweep,
    stagger: {
      amount: fast ? 0.25 : style === 'bloom' ? 0.8 : style === 'rain' ? 0.9 : 1,
      from: fast ? 'start' : STAGGER_FROM[style],
      grid,
    },
  });

  // Canvas2D path: set each dot's quantised tint outright (an interpolated tint would be a new texture copy per frame)
  const recolor = (): void => dots.forEach((d, i) => (d.sprite.tint = colorOf(i)));

  const kill = (): void => {
    moveTw?.kill();
    tintTw?.kill();
    moveTw = tintTw = null;
  };

  const m: Motion = {
    word: '',
    style: 'sweep',
    palette: 0,
    go(word, style, fast = false) {
      kill();
      fitGrid();
      m.word = word;
      m.style = style;
      assign(word);
      if (stage.canvas) recolor();
      const { w, h } = size();
      const f = Math.min(w, h) / 320;
      const to = arrive(style, fast);
      if (style === 'rain' && !fast) {
        // the old word falls away, the new one is dropped in from above the stage
        const tl = gsap.timeline();
        tl.to(sprites, {
          pixi: px({ y: (_i: number, t: { y: number }) => t.y + h * 0.4, alpha: 0 }),
          duration: 0.5,
          ease: 'power2.in',
          stagger: { amount: 0.3, from: 'random' },
        })
          .set(sprites, { pixi: px({ x: (i: number) => dots[i]!.tx, y: () => -rnd(10, h * 0.7), scale: (i: number) => dots[i]!.size }) })
          .to(sprites, to);
        moveTw = live.add(tl);
      } else if (style === 'shatter' && !fast) {
        // Physics2D throws every sprite outward from the middle, then the word pulls them back
        const tl = gsap.timeline();
        tl.to(sprites, {
          physics2D: {
            velocity: () => rnd(220, 620) * f,
            angle: (_i: number, t: { x: number; y: number }) => (Math.atan2(t.y - h / 2, t.x - w / 2) * 180) / Math.PI + rnd(-30, 30),
            gravity: 520 * f,
            friction: 0.02,
          },
          duration: 0.8,
          ease: 'none',
          stagger: { amount: 0.12, from: 'center', grid },
        }).to(sprites, to, '>-0.15');
        moveTw = live.add(tl);
      } else {
        moveTw = live.add(gsap.to(sprites, to));
      }
    },
    setPalette(i) {
      m.palette = ((i % PALETTES.length) + PALETTES.length) % PALETTES.length;
      const p = PALETTES[m.palette]!;
      if (stage.canvas) {
        recolor();
        return;
      }
      fxTw?.kill();
      fxTw = live.add(
        gsap.to(world, { pixi: { hue: p.hue, saturation: p.saturation, brightness: p.brightness }, duration: 1.2, ease: 'power2.inOut' }),
      );
      if (!m.word) return;
      // Mid-transition this only re-tints: tweens not started yet read the new palette when they
      // initialise, and 'auto' overwrite takes the tint off those already running
      tintTw?.kill();
      tintTw = live.add(
        gsap.to(sprites, {
          pixi: px({ tint: (k: number) => colorOf(k) }),
          duration: 0.9,
          ease: 'sine.inOut',
          overwrite: 'auto',
          stagger: { amount: 0.6, from: 'start', grid },
        }),
      );
    },
    refit() {
      stage.setCount(particleCount(size().w, size().h, stage.canvas));
      if (m.word) m.go(m.word, m.style, true);
    },
    kill() {
      kill();
      fxTw?.kill();
      fxTw = null;
    },
  };
  if (!stage.canvas) gsap.set(world, { pixi: { hue: PALETTES[0]!.hue, saturation: PALETTES[0]!.saturation, brightness: PALETTES[0]!.brightness } });
  return m;
}
