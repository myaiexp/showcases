// Two small animations written for the state-machine examples: states as markers, zones as layers
//
// A plain Lottie JSON has no manifest, so a PlaybackState's `animation` is "" and its `segment`
// names a marker. `statesScene()` has one marker per look (idle, hover, press, done);
// `zonesScene()` has three named layers (left, middle, right) that pointer interactions can
// target with `layerName`, and a marker that lights each one.
import {
  animation, ellipse, fill, group, keys, rect, rgb, shapeLayer, star, EASE,
  type Json,
} from './lottie.ts';

export const LOOKS = {
  idle: '#4f6df5',
  hover: '#ffb703',
  press: '#ef476f',
  done: '#06d6a0',
} as const;
export type Look = keyof typeof LOOKS;

/** 300×300, 30 fps. Markers: idle 0–60, hover 60–120, press 120–180, done 180–240. */
export function statesScene(): Json {
  const order: Look[] = ['idle', 'hover', 'press', 'done'];
  const colour = keys(order.map((n, i): [number, number[]] => [i * 60, rgb(LOOKS[n])]).concat([[240, rgb(LOOKS.done)]]), EASE.hold);
  const size = keys([[0, [92, 92]], [30, [100, 100]], [60, [92, 92]], [90, [124, 124]], [120, [118, 118]], [135, [70, 130]], [150, [130, 70]], [180, [100, 100]], [240, [100, 100]]], EASE.inOut);
  const spin = keys([[0, 0], [180, 0], [240, 360]], EASE.inOut);
  return animation({
    w: 300, h: 300, fr: 30, op: 240, nm: 'states',
    markers: order.map((cm, i) => ({ cm, tm: i * 60, dr: 60 })),
    layers: [
      shapeLayer('mark', [group('mark', [star(5, 34, 15), fill([1, 1, 1], keys([[0, 0], [179, 0], [180, 0], [210, 100], [240, 100]], EASE.inOut))])], { p: [150, 150], r: spin }),
      shapeLayer('orb', [group('orb', [ellipse([170, 170]), fill(colour)], { s: size })], { p: [150, 150] }),
    ],
  });
}

export const ZONES = ['left', 'middle', 'right'] as const;
export type Zone = (typeof ZONES)[number];

/** 300×200, 30 fps. Layers left/middle/right; markers rest 0–30, then left, middle, right (30 frames each). */
export function zonesScene(): Json {
  const centre: Record<Zone, number> = { left: 55, middle: 150, right: 245 };
  const dim = rgb('#3a4157');
  const lit = ['#4f6df5', '#ffb703', '#ef476f'].map(rgb);
  const layers = ZONES.map((nm, z) => {
    const at = 30 + z * 30;
    const colour = keys([[0, dim], [at, dim], [at + 1, lit[z]!], [at + 29, lit[z]!], [at + 30, dim], [120, dim]], EASE.hold);
    const grow = keys([[0, [100, 100]], [at, [100, 100]], [at + 10, [118, 118]], [at + 29, [100, 100]], [120, [100, 100]]], EASE.inOut);
    return shapeLayer(nm, [group(nm, [rect([76, 76], [0, 0], 14), fill(colour)], { s: grow })], { p: [centre[nm], 100] });
  });
  return animation({
    w: 300, h: 200, fr: 30, op: 120, nm: 'zones', layers,
    markers: [{ cm: 'rest', tm: 0, dr: 30 }, ...ZONES.map((cm, z) => ({ cm, tm: 30 + z * 30, dr: 30 }))],
  });
}

