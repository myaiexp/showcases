// The plate: the note's groups, built at draft or full resolution, rosettes apart so they can turn alone
import paper from 'paper';
import { bandLine, roundedFrame, type Quality } from './curves.ts';
import { BAND_AMP, BAND_MID, DENOMS, FRAME_INSET, INKS, ISSUER, NOTE_H, NOTE_W, PLEDGE, SERIAL, type Ink } from './data.ts';
import { letter, microLine } from './microtext.ts';
import { buildNumeral, numeralHeight, numeralWidth, styleNumeral } from './numeral.ts';
import { buildRosette } from './rosette.ts';

export interface PlateState {
  lobes: number;
  reach: number;
  lines: number;
  swell: number;
  ink: number;
  denom: number;
}

export const DEFAULT_STATE: PlateState = { lobes: 7, reach: 1.5, lines: 26, swell: 0.7, ink: 0, denom: 3 };

export const BIG = { x: 250, y: 200, r: 140 };
export const SMALL = { x: 585, y: 214, r: 70 };
const UNIT = 4;
const FRAME_R = 34;

export interface Plate {
  state: PlateState;
  /** The whole note in note coordinates (0..NOTE_W, 0..NOTE_H); `layout` fits it into the canvas. */
  note: paper.Group;
  /** The static engraving: paper, band, keylines, numerals, lettering. One buffered group. */
  back: paper.Group;
  big: paper.Group;
  small: paper.Group;
  ink(): Ink;
  rosettes(quality: Quality): void;
  fixed(quality: Quality): void;
  /** The denomination in its two corners. Building the area costs ~150 ms the first time, so call it as its own step. */
  numerals(): void;
  /** Lettering needs the fonts: call it once they have loaded, and after `fixed()` again. */
  lettering(): void;
  /** Fits the note, with `margin` px around it, into `area` (canvas px) and lays the desk under it. */
  layout(area: paper.Rectangle, bounds: paper.Rectangle, shadow: number): void;
}

/**
 * A rosette: `spin` (returned) holds the lines and carries the position and turn; its parent is the
 * buffered, blended group, which must keep an identity matrix. Paper's `getPreviewBounds(viewMatrix)`
 * applies a group's own matrix twice once a child has effects (a stroke profile), so a buffered group
 * with a matrix of its own gets a misplaced buffer and draws nothing but a fragment.
 */
function rosetteGroup(): paper.Group {
  const spin = new paper.Group({ applyMatrix: false });
  spin.pivot = new paper.Point(0, 0);
  const frame = new paper.Group({ children: [spin] });
  frame.buffered = true;
  frame.blendMode = 'multiply';
  return spin;
}

export function createPlate(initial: PlateState): Plate {
  const state = { ...initial };
  const desk = new paper.Group();
  const deskTop = new paper.Path.Rectangle({ rectangle: new paper.Rectangle(0, 0, 1, 1), fillColor: new paper.Color('#1a1714') });
  const shadow = new paper.Path.Rectangle({ rectangle: new paper.Rectangle(0, 0, 1, 1), radius: 8, fillColor: new paper.Color('#000') });
  desk.addChildren([deskTop, shadow]);

  const back = new paper.Group();
  back.buffered = true;
  const big = rosetteGroup();
  big.position = new paper.Point(BIG.x, BIG.y);
  const small = rosetteGroup();
  small.position = new paper.Point(SMALL.x, SMALL.y);
  const note = new paper.Group({ children: [back, big.parent!, small.parent!], applyMatrix: false });
  const cache: NumeralCache = { text: '', shape: null };
  let corners: paper.Group | null = null;
  let letters: paper.Group | null = null;
  let hasFonts = false;
  const ink = (): Ink => INKS[state.ink] ?? INKS[0]!;

  const rosettes = (quality: Quality): void => {
    const c = ink();
    const spec = { lobes: state.lobes, reach: state.reach, lines: state.lines, swell: state.swell, inkA: c.a, inkB: c.b, quality };
    buildRosette(big, { ...spec, radius: BIG.r });
    buildRosette(small, {
      ...spec,
      radius: SMALL.r,
      lobes: Math.max(5, state.lobes - 2),
      reach: state.reach * 0.75,
      lines: Math.max(6, Math.round(state.lines * 0.7)),
      inkA: c.b,
      inkB: c.a,
    });
  };

  const fixed = (quality: Quality): void => {
    const c = ink();
    back.removeChildren();
    letters = null;
    corners = null;
    const sheet = new paper.Path.Rectangle({ rectangle: new paper.Rectangle(0, 0, NOTE_W, NOTE_H), radius: 8, insert: false });
    sheet.fillColor = new paper.Color({
      gradient: { stops: [c.paper, c.paper, c.ground], radial: true },
      origin: new paper.Point(NOTE_W / 2, NOTE_H / 2),
      destination: new paper.Point(NOTE_W * 0.62, NOTE_H * 0.9),
    });
    back.addChild(sheet);
    back.addChild(band(quality, c));
    for (const [inset, w] of [[FRAME_INSET + 3, 0.9], [FRAME_INSET + 6, 0.35], [FRAME_INSET + 26, 0.35], [FRAME_INSET + 29, 0.9]] as const) {
      const r = new paper.Path.Rectangle({ rectangle: new paper.Rectangle(inset, inset, NOTE_W - 2 * inset, NOTE_H - 2 * inset), radius: FRAME_R - (inset - FRAME_INSET - 3), insert: false });
      r.strokeColor = new paper.Color(c.a);
      r.strokeWidth = w;
      back.addChild(r);
    }
    if (cache.text === String(DENOMS[state.denom]?.value)) numeralStep();
    if (hasFonts) lettering();
  };

  const numeralStep = (): void => {
    corners?.remove();
    corners = numerals(ink(), DENOMS[state.denom]?.value ?? 0, cache);
    back.addChild(corners);
  };

  const lettering = (): void => {
    hasFonts = true;
    letters?.remove();
    const c = ink();
    const g = new paper.Group();
    letters = g;
    back.addChild(g);
    const denom = DENOMS[state.denom] ?? DENOMS[0]!;
    const rect = new paper.Rectangle(FRAME_INSET + 34, FRAME_INSET + 34, NOTE_W - 2 * (FRAME_INSET + 34), NOTE_H - 2 * (FRAME_INSET + 34));
    microLine(g, new paper.Path.Rectangle({ rectangle: rect, radius: 9, insert: false }), 3.1, c.a);
    microLine(g, new paper.Path.Circle({ center: [BIG.x, BIG.y], radius: BIG.r + 7, insert: false }), 3.2, c.b);
    microLine(g, new paper.Path.Circle({ center: [SMALL.x, SMALL.y], radius: SMALL.r + 7, insert: false }), 3.2, c.a);
    letter(g, { content: ISSUER.toUpperCase(), at: [525, 88], size: 25, color: c.a, family: 'Lora', weight: 700, align: 'center' });
    letter(g, { content: PLEDGE, at: [525, 108], size: 11.5, color: c.b, family: 'Lora', italic: true, align: 'center' });
    letter(g, { content: denom.words, at: [585, 318], size: 12.5, color: c.a, family: 'Lora', weight: 700, align: 'center' });
    letter(g, { content: SERIAL, at: [FRAME_INSET + 40, 70], size: 11, color: c.b, family: 'Inter', weight: 600 });
    letter(g, { content: SERIAL, at: [NOTE_W - FRAME_INSET - 40, 346], size: 11, color: c.b, family: 'Inter', weight: 600, align: 'right' });
  };

  const layout = (area: paper.Rectangle, bounds: paper.Rectangle, shadowBlur: number): void => {
    // A tall canvas (a phone held upright) turns the note on its side so it can use the height.
    const turned = area.height > area.width * 1.25;
    const [fw, fh] = turned ? [NOTE_H, NOTE_W] : [NOTE_W, NOTE_H];
    const s = Math.min(area.width / fw, area.height / fh);
    note.matrix = new paper.Matrix()
      .translate(area.center)
      .rotate(turned ? 90 : 0, new paper.Point(0, 0))
      .scale(s)
      .translate(-NOTE_W / 2, -NOTE_H / 2);
    deskTop.bounds = bounds;
    deskTop.fillColor = new paper.Color({
      gradient: { stops: ['#2a2520', '#14110f'], radial: true },
      origin: bounds.center,
      destination: bounds.center.add(new paper.Point(bounds.width * 0.6, bounds.height * 0.8)),
    });
    shadow.bounds = new paper.Rectangle(area.center.subtract(new paper.Point((fw * s) / 2, (fh * s) / 2)), new paper.Size(fw * s, fh * s));
    shadow.shadowColor = new paper.Color(0, 0, 0, 0.7);
    shadow.shadowBlur = shadowBlur;
    shadow.shadowOffset = new paper.Point(0, shadowBlur * 0.4);
  };

  return { state, note, back, big, small, ink, rosettes, fixed, numerals: numeralStep, lettering, layout };
}

/** The border band: two families of waves whose beats make the interference, one ink each. */
function band(quality: Quality, c: Ink): paper.Group {
  const g = new paper.Group();
  const inset = FRAME_INSET + 3;
  const frame = roundedFrame(inset, inset, NOTE_W - 2 * inset, NOTE_H - 2 * inset, FRAME_R);
  const waves = Math.round(frame.length / 24);
  const draft = quality === 'draft';
  const lines = (count: number, ww: number, color: string, amp: number, beats: number, width: number, dir: 1 | -1): void => {
    for (let i = 0; i < count; i++) {
      const p = bandLine({ frame, mid: BAND_MID, amp, waves: ww, phase: dir * (i / count) * Math.PI * 2, beats, beatDepth: 0.4, quality });
      p.strokeColor = new paper.Color(color);
      p.strokeWidth = width;
      g.addChild(p);
    }
  };
  lines(draft ? 5 : 10, waves, c.a, BAND_AMP, 0, 0.45, 1);
  lines(draft ? 4 : 8, Math.round(waves / 2), c.b, BAND_AMP + 1, 6, 0.5, -1);
  return g;
}

/** The denomination in two corners: one built area, cloned, in the two inks. */
function numerals(c: Ink, value: number, cache: NumeralCache): paper.Group {
  const text = String(value);
  if (cache.text !== text) {
    cache.shape?.remove();
    cache.shape = buildNumeral(text, UNIT);
    cache.text = text;
  }
  const w = numeralWidth(text) * UNIT;
  const h = numeralHeight(UNIT);
  const g = new paper.Group();
  const corner = (x: number, y: number, color: string): void => {
    const item = cache.shape!.clone({ insert: false }) as paper.PathItem;
    item.position = new paper.Point(x + w / 2, y + h / 2);
    styleNumeral(item, color);
    g.addChild(item);
  };
  corner(NOTE_W - FRAME_INSET - 37 - w, FRAME_INSET + 43, c.a);
  corner(FRAME_INSET + 37, NOTE_H - FRAME_INSET - 43 - h, c.b);
  return g;
}

interface NumeralCache {
  text: string;
  shape: paper.PathItem | null;
}
