// One neon tube: glass edge, coloured tube, hot core, soft glow and the wall spill it throws
import paper from 'paper';

export const NEON = [
  { name: 'Hot pink', hex: '#ff2d9b' },
  { name: 'Cyan', hex: '#27e6ff' },
  { name: 'Warm white', hex: '#ffe2b8' },
  { name: 'Amber', hex: '#ffa21f' },
  { name: 'Lime', hex: '#a2ff3c' },
  { name: 'Violet', hex: '#a066ff' },
] as const;

const TUBE_W = 7;
const CORE_W = 2.4;
const GLOW_W = 11;
const GLASS_W = 11.5;

export interface Layers {
  /** Coloured light on the wall: the lowest layer above the bricks. */
  spill: paper.Group;
  /** Every tube's glow, in ONE group so one blend mode and one offscreen pass cover them all. */
  glow: paper.Group;
  /** Glass edges, tubes, cores and standoffs. */
  glass: paper.Group;
}

export interface Tube {
  color: number;
  len: number;
  /** 0 is unlit glass, 1 is fully lit. */
  level: number;
  /** A tube removed by undo or by the 12-tube cap; animations skip it. */
  dead: boolean;
  body: paper.Path;
  core: paper.Path;
  glow: paper.Path;
  glass: paper.Group;
  spill: paper.Path;
  /** The glass edge; null if outline() failed on a tangled stroke. */
  outline: paper.PathItem | null;
}

export function createLayers(): Layers {
  const spill = new paper.Group({ blendMode: 'screen' });
  const glow = new paper.Group({ blendMode: 'add' });
  const glass = new paper.Group();
  return { spill, glow, glass };
}

export function lighten(hex: string, k: number, alpha = 1): paper.Color {
  const c = new paper.Color(hex);
  return new paper.Color(c.red + (1 - c.red) * k, c.green + (1 - c.green) * k, c.blue + (1 - c.blue) * k, alpha);
}

/** A bracket screw where the tube is held off the wall. */
function standoff(at: paper.Point): paper.Group {
  const { Path, Group, Color } = paper;
  const cap = new Path.Circle({ center: at, radius: 5, fillColor: new Color('#23262c'), strokeColor: new Color('#757c86') });
  cap.strokeWidth = 1;
  cap.strokeScaling = false;
  const slot = new Path.Line({ from: at.add([-2.6, 0]), to: at.add([2.6, 0]), strokeColor: new Color('#9aa2ad') });
  slot.strokeWidth = 1.2;
  slot.strokeScaling = false;
  return new Group([cap, slot]);
}

/** The gradient disc of coloured light a lit tube throws on the bricks around it. */
function makeSpill(hex: string, bounds: paper.Rectangle): paper.Path {
  const { Gradient, GradientStop, Color, Path } = paper;
  const g = new Gradient();
  g.radial = true;
  g.stops = [new GradientStop(lighten(hex, 0, 0.3), 0), new GradientStop(lighten(hex, 0, 0), 1)];
  const reach = Math.max(bounds.width, bounds.height) * 0.4 + 45;
  const center = bounds.center;
  const disc = new Path.Circle({ center, radius: reach, insert: false });
  disc.fillColor = new Color(g, center, center.add(new paper.Point(reach, 0)));
  return disc;
}

const STEP = 14;

/**
 * The glass edge: outline() of a polyline copy of the centre path. Curves are resampled with
 * getPointAt at about STEP px (at most 48 points), because outline() on curved segments is slow.
 * Returns null if outline() throws.
 */
function glassEdge(src: paper.Path): paper.PathItem | null {
  const { Path, Point, Color } = paper;
  try {
    let flat: paper.Path;
    if (src.hasHandles()) {
      const n = Math.max(2, Math.min(48, Math.ceil(src.length / STEP)));
      const count = src.closed ? n : n + 1;
      const pts: paper.Point[] = [];
      for (let i = 0; i < count; i++) {
        const p = src.getPointAt((src.length * i) / n);
        if (p) pts.push(new Point(p.x, p.y));
      }
      flat = new Path({ segments: pts, closed: src.closed, insert: false });
    } else {
      flat = new Path({ pathData: src.pathData, insert: false });
    }
    const edge = flat.outline({ width: GLASS_W, join: 'round', cap: 'round', insert: false });
    edge.strokeColor = new Color(0.86, 0.93, 1, 0.55);
    edge.strokeWidth = 1;
    edge.strokeScaling = false;
    return edge;
  } catch {
    return null;
  }
}

/**
 * Builds a tube along `src`'s geometry (the source keeps its own style and is left to the caller).
 * `outline()` runs here, once; the tube starts unlit, so the caller lights it with `setLevel`.
 */
export function buildTube(layers: Layers, src: paper.Path, color: number, blur: number): Tube {
  const { Path, Color, Point } = paper;
  const hex = NEON[color % NEON.length]!.hex;
  const shape = (): paper.Path => new Path({ pathData: src.pathData, insert: false });

  const glow = shape();
  glow.strokeColor = lighten(hex, 0, 0.4);
  glow.strokeWidth = GLOW_W;
  glow.strokeCap = 'round';
  glow.strokeJoin = 'round';
  glow.shadowColor = lighten(hex, 0, 0.95);
  glow.shadowBlur = blur;
  glow.shadowOffset = new Point(0, 0);

  const body = shape();
  body.strokeColor = new Color(hex);
  body.strokeWidth = TUBE_W;
  body.strokeCap = 'round';
  body.strokeJoin = 'round';

  const core = shape();
  core.strokeColor = lighten(hex, 0.82);
  core.strokeWidth = CORE_W;
  core.strokeCap = 'round';
  core.strokeJoin = 'round';

  const outline = glassEdge(src);

  const len = src.length;
  const ends = [src.getPointAt(0), src.getPointAt(src.closed ? len / 2 : len)].filter((p): p is paper.Point => !!p);
  const standoffs = ends.map(standoff);
  const spill = makeSpill(hex, src.bounds);

  const glass = new paper.Group({ children: [...(outline ? [outline] : []), body, core, ...standoffs], insert: false });
  layers.spill.addChild(spill);
  layers.glow.addChild(glow);
  layers.glass.addChild(glass);
  const tube: Tube = { color, len, level: -1, dead: false, body, core, glow, glass, spill, outline };
  setLevel(tube, 0);
  return tube;
}

/** Sets how lit a tube is (0 unlit glass, 1 full). Hidden parts cost nothing to draw. */
export function setLevel(t: Tube, v: number): void {
  const level = Math.max(0, Math.min(1, v));
  if (level === t.level) return;
  t.level = level;
  const on = level > 0.01;
  t.glow.visible = t.body.visible = t.core.visible = t.spill.visible = on;
  if (on) t.glow.opacity = t.body.opacity = t.core.opacity = t.spill.opacity = level;
  if (t.outline) t.outline.opacity = 1 - 0.6 * level;
}

/** Draws the lit parts on along the tube: p from 0 (nothing) to 1 (whole), through dashOffset. */
export function setDraw(t: Tube, p: number): void {
  for (const item of [t.body, t.core, t.glow]) {
    if (p >= 1) {
      item.dashArray = [];
      item.dashOffset = 0;
    } else {
      item.dashArray = [t.len, t.len];
      item.dashOffset = t.len * (1 - p);
    }
  }
}

export function destroyTube(t: Tube): void {
  t.dead = true;
  t.glow.remove();
  t.spill.remove();
  t.glass.remove();
}
