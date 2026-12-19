// Palette Lab card: three control points drift and the interpolation space cycles
import type { Stage } from '../../shared/stage.ts';
import { SPACES, type Hcl, type Lab } from './scale.ts';

/** The card's three points before they drift: a wide sweep of hue so the spaces visibly differ. */
const BASE: readonly Hcl[] = [
  { h: 265, c: 55, l: 22 },
  { h: 150, c: 62, l: 60 },
  { h: 95, c: 85, l: 92 },
];

const wave = (t: number, period: number, phase = 0): number => Math.sin((t / period) * Math.PI * 2 + phase);

/** Where the base points are `t` ms into the loop. The middle point keeps its lightness, so the disc stays put. */
export function drifted(t: number): Hcl[] {
  const [a, b, c] = BASE as [Hcl, Hcl, Hcl];
  return [
    { h: a.h + 32 * wave(t, 7200), c: a.c * (1 + 0.25 * wave(t, 6100, 1)), l: a.l + 5 * wave(t, 5300) },
    { h: b.h + 60 * wave(t, 8300, 2), c: b.c + 20 * wave(t, 5900), l: b.l },
    { h: c.h + 28 * wave(t, 9100, 3), c: c.c * (1 + 0.15 * wave(t, 6700, 2)), l: c.l + 4 * wave(t, 6300, 0.5) },
  ];
}

export function spaceAt(t: number) {
  return SPACES[Math.floor(t / 3000) % SPACES.length] ?? 'Lab';
}

/** Steps the model on a timer; the caller's `refresh` redraws. Loops forever and holds no state beyond `t`. */
export function runCard(stage: Stage, lab: Lab, refresh: () => void): void {
  const step = 50;
  let t = 0;
  lab.sel = 1;
  const apply = (): void => {
    lab.palette = { ...lab.palette, space: spaceAt(t), points: drifted(t) };
    refresh();
  };
  apply();
  stage.every(step, () => {
    t += step;
    apply();
  });
}
