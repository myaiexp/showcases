// Jewel palette, pane gradients with an elliptical sheen, and the drifting sun overlay
import paper from 'paper';

export interface Hue {
  name: string;
  light: string;
  mid: string;
  deep: string;
}

export const PALETTE: readonly Hue[] = [
  { name: 'Cobalt', light: '#86adff', mid: '#2150d6', deep: '#0b1f6e' },
  { name: 'Ruby', light: '#ff8a94', mid: '#c4122f', deep: '#5c0716' },
  { name: 'Amber', light: '#ffe494', mid: '#f0a416', deep: '#8a4806' },
  { name: 'Emerald', light: '#94f2b8', mid: '#12a05a', deep: '#06442b' },
  { name: 'Violet', light: '#d6aaff', mid: '#7b2fcb', deep: '#33126c' },
  { name: 'Clear', light: '#ffffff', mid: '#cfe4eb', deep: '#7b98a5' },
];

/** A gradient from [colour, offset] stops (the typings' Gradient constructor takes no arguments). */
export function makeGradient(stops: [paper.Color | string, number][], radial: boolean): paper.Gradient {
  const g = new paper.Gradient();
  g.stops = stops.map(([c, o]) => new paper.GradientStop(typeof c === 'string' ? new paper.Color(c) : c, o));
  g.radial = radial;
  return g;
}

export const LEAD = '#14100e';
export const LEAD_WIDTH = 7;

/**
 * Fills a pane with a radial gradient whose origin, destination and aspect come from its bounds,
 * so the sheen is an ellipse that fits the pane. Call again after every split.
 */
export function paintPane(item: paper.PathItem, hue: number): void {
  const h = PALETTE[hue % PALETTE.length] ?? PALETTE[0]!;
  const b = item.bounds;
  const wide = b.width >= b.height;
  const along = Math.max(b.width, b.height) * 0.62;
  const ratio = Math.min(b.width, b.height) / Math.max(b.width, b.height);
  const gradient = makeGradient(
    [
      [h.light, 0],
      [h.mid, 0.55],
      [h.deep, 1],
    ],
    true,
  );
  const origin = b.center;
  const destination = origin.add(wide ? new paper.Point(along, 0) : new paper.Point(0, along));
  const highlight = origin.add(new paper.Point(-b.width * 0.14, -b.height * 0.2));
  item.fillColor = new paper.Color(gradient, origin, destination, highlight, Math.max(0.3, ratio));
  item.strokeColor = new paper.Color(LEAD);
  item.strokeWidth = LEAD_WIDTH;
  item.strokeJoin = 'round';
  item.strokeCap = 'round';
}

export interface Sun {
  group: paper.Group;
  /** Moves the sun to where it is `t` seconds into its drift. */
  drift(t: number): void;
}

/** One radial-gradient disc, screen-blended over the glass only (clipped to the window). */
export function createSun(window: paper.Path, area: paper.Rectangle): Sun {
  const R = Math.max(area.width, area.height) * 0.5;
  const c = area.center;
  const gradient = makeGradient(
    [
      [new paper.Color(1, 0.95, 0.78, 0.9), 0],
      [new paper.Color(1, 0.8, 0.45, 0.32), 0.45],
      [new paper.Color(1, 0.7, 0.3, 0), 1],
    ],
    true,
  );
  const disc = new paper.Path.Circle({ center: c, radius: R, applyMatrix: false });
  disc.fillColor = new paper.Color(gradient, c, c.add(new paper.Point(R, 0)));
  const mask = window.clone({ insert: false });
  mask.clipMask = true;
  const group = new paper.Group({ children: [mask, disc], blendMode: 'screen', insert: true });
  return {
    group,
    drift(t) {
      disc.position = c.add(
        new paper.Point(Math.sin(t * 0.23) * area.width * 0.42, Math.sin(t * 0.15 + 1.3) * area.height * 0.38),
      );
    },
  };
}
