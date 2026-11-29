// The badge animation as Lottie JSON, with every restylable property exposed as a slot
import { animation, EASE, ellipse, fill, gradientFill, group, keys, rect, rgb, shapeLayer, stroke, trim, value } from '../../shared/lottie.ts';

const W = 480;
const H = 360;
const OP = 150;

/**
 * Slots (`"sid"` on a property): `card` (gradient), `accent` (colour), `weight` (scalar stroke
 * width), `orbit` (vector scale of the ring group), `label` (text document).
 */
export function badge(): Record<string, unknown> {
  const card = shapeLayer('card', [
    rect([W - 40, H - 40], [0, 0], 36),
    gradientFill([[0, rgb('#1b2a4a')], [1, rgb('#3a1c5c')]], [-(W / 2), -(H / 2)], [W / 2, H / 2], false, 'card'),
  ], { p: [W / 2, H / 2] });

  const ring = shapeLayer('ring', [
    group('orbit', [
      ellipse([170, 170]),
      stroke(value([...rgb('#ffd166'), 1], 'accent'), value(14, 'weight')),
      trim(keys([[0, 0], [OP / 2, 30], [OP, 0]]), keys([[0, 20], [OP / 2, 90], [OP, 20]]), keys([[0, 0], [OP, 360]], EASE.linear)),
    ], { s: value([100, 100], 'orbit') }),
  ], { p: [W / 2, 150] });

  const dot = shapeLayer('dot', [
    ellipse(keys([[0, [34, 34]], [OP / 2, [52, 52]], [OP, [34, 34]]])),
    fill(value([...rgb('#ffd166'), 1], 'accent')),
  ], { p: [W / 2, 150] });

  // A text layer (ty 5): its document is slotted as a whole with "sid" on `t.d`.
  const label = {
    ty: 5, nm: 'label', ind: 99, ip: 0, op: OP, st: 0, sr: 1,
    ks: { p: value([W / 2, 300]), a: value([0, 0]), s: value([100, 100]), r: value(0), o: value(100) },
    t: {
      d: { sid: 'label', k: [{ t: 0, s: { t: 'LOADING', f: 'Kalam', s: 44, fc: [1, 1, 1], j: 2, tr: 60, lh: 52 } }] },
      a: [], m: { a: value([0, 0]) }, p: {},
    },
  };

  return animation({
    w: W, h: H, fr: 60, op: OP, nm: 'badge',
    layers: [label, dot, ring, card],
    fonts: { list: [{ fName: 'Kalam', fFamily: 'Kalam', fStyle: 'Bold' }] },
  });
}
