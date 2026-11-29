// A small scene with one slot of every kind, shared by the Themes and Slots examples
//
// Written with shared/lottie.ts. The slot ids are the contract: `sky` (gradient), `blob` (bezier
// path), `blobFill`, `ring`, `accent` (colours), `ringWidth`, `spin`, `opacity` (scalars), `size`,
// `dotPos` (vectors), `dot` (colour).
import {
  animation, bezier, ellipse, fill, gradientFill, group, keys, path, rect, rgb, shapeLayer, star, stroke, value, EASE,
  type Json, type Prop,
} from './lottie.ts';

/** `sid` on a static or animated property. */
export const slot = (p: Prop, sid: string): Prop => ({ ...p, sid });

export interface LabOptions {
  /** Keep the star turning (default true); a static scene shows slot changes more plainly. */
  spin?: boolean;
}

/** The lab scene: 400×400, 180 frames at 60 fps, looping. */
export function slotsLab({ spin = true }: LabOptions = {}): Json {
  const blobShape = bezier(
    [[-220, 0], [-90, -46], [60, -20], [220, 6], [220, 90], [-220, 90]],
    true,
    [[0, 0], [-40, 0], [-40, 0], [-40, 0], [0, 0], [0, 0]],
    [[0, 0], [40, 0], [40, 0], [40, 0], [0, 0], [0, 0]],
  );
  return animation({
    w: 400, h: 400, fr: 60, op: 180, nm: 'slots lab',
    layers: [
      shapeLayer('dot', [group('dot', [ellipse([30, 30]), fill(slot(value(rgb('#ffd166')), 'dot'))])], {
        p: slot(keys([[0, [330, 70]], [90, [70, 70]], [180, [330, 70]]], EASE.inOut), 'dotPos'),
      }),
      shapeLayer('star', [group('star', [star(5, 80, 36), fill(slot(value(rgb('#ef476f')), 'accent'))])], {
        p: [200, 190], r: slot(spin ? keys([[0, 0], [180, 360]], EASE.linear) : value(0), 'spin'),
        s: slot(value([100, 100]), 'size'), o: slot(value(100), 'opacity'),
      }),
      shapeLayer('ring', [group('ring', [ellipse([210, 210]), stroke(slot(value(rgb('#06d6a0')), 'ring'), slot(value(8), 'ringWidth'))])], { p: [200, 190] }),
      shapeLayer('blob', [group('blob', [path(slot(value(blobShape as never), 'blob')), fill(slot(value(rgb('#118ab2')), 'blobFill'))])], { p: [200, 310] }),
      shapeLayer('sky', [group('sky', [rect([400, 400]), gradientFill([[0, rgb('#1b2a49')], [1, rgb('#3d1f5c')]], [0, -200], [0, 200], false, 'sky')])], { p: [200, 200] }),
    ],
  });
}
