// Lumen: the one master timeline (paused, a label per chapter) the scroller scrubs and the card loops
import { gsap } from 'gsap';
import { CHAPTERS, SPECS, type ChapterId, type CopyRefs } from './copy.ts';
import { J1, J2, J3, NARROW_SHADES, OFFSETS, RIM, SHADES, VIEWS, type LampRefs, type View } from './lamp.ts';

/** Where each label sits on the timeline; the shades chapter has two extra resting points. */
export const AT = { hero: 2.4, explode: 8.4, adjust: 14.4, shades: 20.4, pendant: 22.8, saucer: 25.2, spec: 31.2 } as const;
export const LABELS = Object.keys(AT) as (keyof typeof AT)[];
export const DURATION = AT.spec + 1;

export interface Parts {
  lamp: LampRefs;
  copy: CopyRefs;
  lines: Record<ChapterId, Element[]>;
  narrow: boolean;
}

const WARM = '#ff9a45';
const MID = '#ffe6c2';
const COOL = '#d6e8ff';
const DIM = 'rgba(239,232,218,0.28)';
const BRASS = '#c79a52';

export function buildTimeline({ lamp, copy, lines, narrow }: Parts): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
  const O = OFFSETS;
  const host: Element = lamp.svg.closest('.lm-stage') ?? lamp.svg;

  // Starting state: nothing drawn, light off, every chapter but the first hidden
  gsap.set(lamp.svg, { opacity: 1 });
  gsap.set(lamp.view, { svgOrigin: '0 0', ...VIEWS.hero });
  gsap.set(lamp.draw, { drawSVG: '0%' });
  gsap.set(lamp.fills, { fillOpacity: 0 });
  gsap.set(lamp.arms, { strokeWidth: 2.5 });
  gsap.set([lamp.glow, lamp.cone, lamp.pool], { opacity: 0 });
  gsap.set(lamp.lower, { svgOrigin: `${J1.x} ${J1.y}` });
  gsap.set(lamp.upper, { svgOrigin: `${J2.x} ${J2.y}` });
  gsap.set(lamp.head, { svgOrigin: `${J3.x} ${J3.y}` });
  gsap.set(lamp.cone, { svgOrigin: `${RIM.x} ${RIM.y}` });
  gsap.set(lamp.callouts.map((c) => c.line), { drawSVG: '0%' });
  gsap.set(lamp.callouts.flatMap((c) => [c.dot, c.text]), { opacity: 0 });
  gsap.set(CHAPTERS.map((c) => copy.chapters[c.id]), { autoAlpha: 0 });
  gsap.set(copy.chapters.hero, { autoAlpha: 1 });
  gsap.set(copy.chips, { opacity: 0.6, borderColor: DIM });
  gsap.set(copy.chips[0] ?? [], { opacity: 1, borderColor: BRASS });

  // The colour temperature: one proxy drives the readout, the marker and the light's tint
  const temp = { k: 2700 };
  const paint = (): void => {
    const p = (temp.k - 2700) / 3800;
    const tint = p < 0.5 ? gsap.utils.interpolate(WARM, MID, p * 2) : gsap.utils.interpolate(MID, COOL, p * 2 - 1);
    (host as HTMLElement).style.setProperty('--lm-tint', tint);
    copy.readout.textContent = `${temp.k} K`;
    copy.marker.style.left = `${Math.max(0, Math.min(1, p)) * 100}%`;
  };
  const warm = (to: number, at: number, dur: number): void => {
    tl.to(temp, { k: to, duration: dur, ease: 'power1.inOut', snap: { k: 100 }, onUpdate: paint }, at);
  };
  paint();

  const frame = (v: View, at: number, dur = 2.6): void => {
    tl.to(lamp.view, { scale: v.scale, x: v.x, y: v.y, duration: dur }, at);
  };
  const enter = (id: ChapterId, L: number): void => {
    tl.to(copy.chapters[id], { autoAlpha: 1, duration: 0.3, ease: 'none' }, L - 2.4);
    tl.from(lines[id], { yPercent: 115, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, L - 2.3);
    tl.from(copy.rises[id], { autoAlpha: 0, y: 18, duration: 0.7, stagger: 0.1, ease: 'power2.out' }, L - 1.9);
  };
  const leave = (id: ChapterId, L: number): void => {
    tl.to(copy.chapters[id], { autoAlpha: 0, y: -22, duration: 0.6, ease: 'power1.in' }, L - 4.8);
  };

  // Hero: the outline draws, the fill follows, the lamp switches on, the headline lifts out of its masks
  tl.to(lamp.draw, { drawSVG: '100%', duration: 1.1, ease: 'power1.inOut', stagger: { amount: 0.7 } }, 0);
  tl.to(lamp.fills, { fillOpacity: 1, duration: 0.6, stagger: { amount: 0.3 } }, 1.2);
  tl.to(lamp.arms, { strokeWidth: 7, duration: 0.6 }, 1.3);
  tl.to([lamp.cone, lamp.glow, lamp.pool], { opacity: 1, duration: 0.7 }, 1.7);
  tl.from(lines.hero, { yPercent: 115, duration: 0.9, stagger: 0.12, ease: 'power3.out' }, 0.3);
  tl.from(copy.rises.hero, { autoAlpha: 0, y: 18, duration: 0.7, stagger: 0.12, ease: 'power2.out' }, 0.9);

  // Exploded view: the parts separate and each gets a leader line and a name
  let L: number = AT.explode;
  leave('hero', L);
  frame(VIEWS.explode, L - 4.6);
  const split = L - 4;
  const apart = [
    [lamp.base, O.base],
    [lamp.lower, O.lower],
    [lamp.spring, O.spring],
    [lamp.upper, O.upper],
    [lamp.elbow, O.elbow],
    [lamp.head, O.head],
    [lamp.shadeG, O.shade],
    [lamp.bulbG, O.bulb],
  ] as const;
  for (const [part, o] of apart) tl.to(part, { x: o.x, y: o.y, duration: 2.2 }, split);
  tl.to(lamp.desk, { opacity: 0.2, duration: 1.4 }, split);
  tl.to(lamp.callouts.map((c) => c.line), { drawSVG: '100%', duration: 0.8, stagger: 0.12, ease: 'power1.inOut' }, L - 2.1);
  tl.to(lamp.callouts.flatMap((c) => [c.dot, c.text]), { opacity: 1, duration: 0.4, stagger: 0.06 }, L - 2.1);
  enter('explode', L);

  // Adjust: the arms swing on their joints, the light cone warms and the readout counts 2700 K to 6500 K
  L = AT.adjust;
  leave('explode', L);
  tl.to(lamp.callouts.map((c) => c.line), { drawSVG: '0%', duration: 0.5, ease: 'power1.in' }, L - 5);
  tl.to(lamp.callouts.flatMap((c) => [c.dot, c.text]), { opacity: 0, duration: 0.3 }, L - 5);
  for (const [part] of apart) tl.to(part, { x: 0, y: 0, duration: 2 }, L - 4.5);
  tl.to(lamp.desk, { opacity: 1, duration: 1 }, L - 3.4);
  frame(VIEWS.adjust, L - 4.5);
  const swing = (lo: number, up: number, hd: number, at: number, dur: number): void => {
    tl.to(lamp.lower, { rotation: lo, duration: dur }, at);
    tl.to(lamp.upper, { rotation: up, duration: dur }, at);
    tl.to(lamp.head, { rotation: hd, duration: dur }, at);
  };
  swing(-20, 30, -10, L - 4, 1.3);
  swing(4, -8, 5, L - 2.7, 1.3);
  swing(-6, 12, -6, L - 1.4, 1.1);
  warm(6500, L - 3.8, 3.4);
  enter('adjust', L);

  // Shades: zoom to the head and morph through three shapes, the cone and the chips following
  L = AT.shades;
  leave('adjust', L);
  frame(narrow ? NARROW_SHADES : VIEWS.shades, L - 4.4);
  warm(2900, L - 3.4, 2.4);
  enter('shades', L);
  const swap = (i: 1 | 2, at: number): void => {
    const s = SHADES[i];
    tl.to(lamp.shadePath, { morphSVG: { shape: s.d, shapeIndex: 0 }, duration: 1.2 }, at);
    tl.to(lamp.cone, { scaleX: s.cone, y: s.rimY - RIM.y, duration: 1.2 }, at);
    tl.to(copy.chips[i - 1] ?? [], { opacity: 0.6, borderColor: DIM, duration: 0.5 }, at);
    tl.to(copy.chips[i] ?? [], { opacity: 1, borderColor: BRASS, duration: 0.5 }, at + 0.4);
  };
  swap(1, L + 0.6);
  swap(2, AT.pendant + 0.6);

  // Spec sheet: the lamp steps back and the numbers count up
  L = AT.spec;
  leave('shades', L);
  frame(VIEWS.spec, L - 4.4);
  enter('spec', L);
  SPECS.forEach((s, i) => {
    const o = { v: 0 };
    const num = copy.specNums[i];
    const write = (): void => {
      if (num) num.textContent = o.v.toLocaleString('en-US', { minimumFractionDigits: s.decimals, maximumFractionDigits: s.decimals });
    };
    write();
    tl.to(o, { v: s.value, duration: 2, ease: 'power2.out', snap: { v: s.step }, onUpdate: write }, L - 1.9 + i * 0.15);
  });
  tl.to({}, { duration: 1 }, L);

  for (const name of LABELS) tl.addLabel(name, AT[name]);
  return tl;
}
