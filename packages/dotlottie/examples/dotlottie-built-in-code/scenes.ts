// The two animations packed into the file: a day scene and a night scene, as Lottie JSON
import { animation, EASE, ellipse, fill, group, keys, rect, repeater, rgb, shapeLayer, star, value } from '../../shared/lottie.ts';

const W = 400;
const H = 300;
const OP = 180;

/** The sky is a slot (`sid: "sky"`), so the file's themes can recolour both scenes. */
const sky = (hex: string) =>
  shapeLayer('sky', [rect([W, H]), fill(value([...rgb(hex), 1], 'sky'))], { p: [W / 2, H / 2] });

export function day(): Record<string, unknown> {
  const rays = shapeLayer('rays', [
    group('ray', [rect([10, 34], [0, -78], 5), fill(rgb('#ffd166'))]),
    repeater(12, { r: 30 }),
  ], { p: [W / 2, H / 2 + 10], r: keys([[0, 0], [OP, 90]], EASE.linear), s: keys([[0, [100, 100]], [OP / 2, [112, 112]], [OP, [100, 100]]]) });
  const sun = shapeLayer('sun', [ellipse([96, 96]), fill(rgb('#ffb703'))], { p: [W / 2, H / 2 + 10] });
  const cloud = shapeLayer('cloud', [
    group('puffs', [ellipse([70, 46], [-30, 6]), ellipse([80, 60], [12, -4]), ellipse([60, 40], [46, 10]), fill(rgb('#ffffff'), 92)]),
  ], { p: keys([[0, [-60, 90]], [OP, [W + 60, 90]]], EASE.linear) });
  return animation({ w: W, h: H, fr: 60, op: OP, nm: 'day', layers: [cloud, sun, rays, sky('#8ecae6')], slots: { sky: { p: value([...rgb('#8ecae6'), 1]) } } });
}

export function night(): Record<string, unknown> {
  const stars = [[60, 60], [120, 40], [300, 70], [340, 140], [80, 160], [250, 30]].map(([x, y], i) =>
    shapeLayer(`star ${i + 1}`, [star(5, 9, 4), fill(rgb('#fefae0'))], {
      p: [x!, y!],
      o: keys([[0, 20], [30 + i * 20, 100], [90 + i * 15, 25], [OP, 20]]),
      r: keys([[0, 0], [OP, 72]], EASE.linear),
    }));
  // The crescent is a pale disc with a second disc in the sky colour over it; the second one
  // shares the `sky` slot, so a theme keeps the bite the same colour as the sky.
  const bite = shapeLayer('bite', [ellipse([92, 92]), fill(value([...rgb('#1d3557'), 1], 'sky'))], { p: keys([[0, [W / 2 + 34, H / 2 - 18]], [OP / 2, [W / 2 + 28, H / 2 - 22]], [OP, [W / 2 + 34, H / 2 - 18]]]) });
  const moon = shapeLayer('moon', [ellipse([110, 110]), fill(rgb('#f1faee'))], { p: [W / 2, H / 2] });
  return animation({ w: W, h: H, fr: 60, op: OP, nm: 'night', layers: [bite, moon, ...stars, sky('#1d3557')], slots: { sky: { p: value([...rgb('#1d3557'), 1]) } } });
}
