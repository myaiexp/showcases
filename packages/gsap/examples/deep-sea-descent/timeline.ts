// Deep Sea Descent: the one master timeline, a label per zone (z0 to z4), SEG seconds apart
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import type { Scene } from './scene.ts';
import { SEG, ZONES, rgb } from './zones.ts';

gsap.registerPlugin(MotionPathPlugin);

export interface Readout {
  d: number;
  t: number;
}

export interface Parts {
  ui: Scene;
  /** Each zone title's SplitText characters. */
  chars: Element[][];
  w: number;
  h: number;
  u: number;
  read: Readout;
  /** Called with a flow multiplier while the descent moves: the marine snow streams past faster. */
  flow(v: number): void;
}

/** Offsets (from its resting place) of the curve a creature swims in along. */
function route(from: 'left' | 'right' | 'below', x: number, y: number, size: number, w: number, h: number) {
  const rx = x * w;
  const ry = y * h;
  const sx = from === 'left' ? -(rx + size) : from === 'right' ? w - rx + size : (x < 0.5 ? -1 : 1) * w * 0.16;
  const sy = from === 'below' ? h - ry + size : (from === 'left' ? -1 : 1) * h * 0.14;
  const bend = (x < 0.5 ? 1 : -1) * h * 0.1;
  return [
    { x: sx, y: sy },
    { x: sx * 0.55, y: sy * 0.5 + bend },
    { x: sx * 0.16, y: sy * 0.12 - bend * 0.5 },
    { x: 0, y: 0 },
  ];
}

export function buildTimeline({ ui, chars, w, h, u, read, flow }: Parts): gsap.core.Timeline {
  const first = ZONES[0]!;
  const tl = gsap.timeline({ paused: true });
  const last = ZONES.length - 1;

  // Starting state: the surface. Everything of the deeper zones waits out of sight.
  Object.assign(read, { d: first.depth, t: first.temp });
  ui.paint(read.d, read.t);
  gsap.set(ui.root, { '--ds-t': rgb(first.top), '--ds-b': rgb(first.bot), '--ds-light': first.light });
  gsap.set(ui.torch, { opacity: first.dark });
  gsap.set(
    ui.creatures.map((c) => c.el),
    { xPercent: -50, yPercent: -50 },
  );
  const fl = { v: 1 };
  for (let k = 0; k <= last; k++) tl.addLabel(`z${k}`, k * SEG);

  for (let k = 0; k < last; k++) {
    const s = k * SEG;
    const next = ZONES[k + 1]!;

    // Water, light, readouts
    tl.to(ui.root, { '--ds-t': rgb(next.top), '--ds-b': rgb(next.bot), '--ds-light': next.light, duration: SEG, ease: 'sine.inOut' }, s);
    if (next.dark !== ZONES[k]!.dark) tl.to(ui.torch, { opacity: next.dark, duration: SEG, ease: 'sine.inOut' }, s);
    tl.to(read, { d: next.depth, t: next.temp, snap: { d: 1, t: 0.1 }, duration: SEG, ease: 'sine.inOut', onUpdate: () => ui.paint(read.d, read.t) }, s);
    tl.to(fl, { v: 5, duration: 1.4, ease: 'power2.in', onUpdate: () => flow(fl.v) }, s);
    tl.to(fl, { v: 1, duration: 1.6, ease: 'power2.out', onUpdate: () => flow(fl.v) }, s + SEG - 1.6);

    // The zone we leave: title letters rise out, the note fades, creatures drift up and away
    const out = ui.heads[k]!;
    tl.to(out.kick, { opacity: 0, y: -8, duration: 0.4 }, s);
    tl.to(chars[k]!, { yPercent: -115, duration: 0.5, ease: 'power2.in', stagger: 0.025 }, s);
    tl.to(ui.notes[k]!, { opacity: 0, y: -10, duration: 0.45 }, s + 0.05);
    ui.creatures.forEach((c, i) => {
      if (c.def.zone !== k) return;
      const rise = c.el.offsetHeight / 2 + c.def.y * h + 30;
      tl.to(c.el, { y: -rise, opacity: 0, duration: 1.5, ease: 'power1.in' }, s + 0.05 * (i % 4));
    });
    ui.floors.filter((f) => f.zone === k).forEach((f) => tl.to(f.el, { yPercent: 100, duration: 1.4, ease: 'power2.in' }, s));

    // The zone we reach: floor rises, creatures swim in along curves, title letters rise, note fades in
    ui.floors.filter((f) => f.zone === k + 1).forEach((f) => tl.fromTo(f.el, { yPercent: 100 }, { yPercent: 0, duration: 2.4, ease: 'power2.out' }, s + 1.2));
    ui.creatures.forEach((c, i) => {
      if (c.def.zone !== k + 1) return;
      const at = s + 1.3 + 0.18 * (i % 4);
      const path = route(c.def.from, c.def.x, c.def.y, c.def.w * u + 40, w, h);
      tl.fromTo(c.el, { opacity: 0 }, { opacity: 1, duration: 0.4 }, at);
      tl.to(c.el, { motionPath: { path, curviness: 1.3 }, duration: 2.5, ease: 'power2.out', immediateRender: true }, at);
    });
    const inn = ui.heads[k + 1]!;
    tl.fromTo(inn.kick, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6 }, s + 1.5);
    tl.fromTo(chars[k + 1]!, { yPercent: 115 }, { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: 0.04 }, s + 1.5);
    tl.fromTo(ui.notes[k + 1]!, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8 }, s + 2.1);
  }
  return tl;
}
