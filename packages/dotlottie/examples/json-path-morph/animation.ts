// One path shape, four keyframes: square → circle → diamond → square
const K = 55.2; // handle length for a quarter circle of radius 100
const square = { c: true, v: [[-80, -80], [80, -80], [80, 80], [-80, 80]], i: [[0, 0], [0, 0], [0, 0], [0, 0]], o: [[0, 0], [0, 0], [0, 0], [0, 0]] };
const circle = {
  c: true, v: [[0, -90], [90, 0], [0, 90], [-90, 0]],
  i: [[-K * 0.9, 0], [0, -K * 0.9], [K * 0.9, 0], [0, K * 0.9]],
  o: [[K * 0.9, 0], [0, K * 0.9], [-K * 0.9, 0], [0, -K * 0.9]],
};
const diamond = { c: true, v: [[0, -110], [110, 0], [0, 110], [-110, 0]], i: [[0, 0], [0, 0], [0, 0], [0, 0]], o: [[0, 0], [0, 0], [0, 0], [0, 0]] };
const ease = { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } };

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 180, w: 380, h: 380, nm: 'morph', ddd: 0, assets: [],
  layers: [{
    ty: 4, nm: 'morph', ind: 1, ip: 0, op: 180, st: 0, sr: 1,
    ks: { a: { a: 0, k: [0, 0] }, p: { a: 0, k: [190, 190] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
    shapes: [{ ty: 'gr', nm: 'morph', it: [
      {
        ty: 'sh', nm: 'path',
        // an animated path: each keyframe's `s` is a one-element list holding a bezier
        ks: { a: 1, k: [{ t: 0, s: [square], ...ease }, { t: 60, s: [circle], ...ease }, { t: 120, s: [diamond], ...ease }, { t: 180, s: [square] }] },
      },
      {
        ty: 'fl', nm: 'fill', o: { a: 0, k: 100 }, r: 1,
        c: { a: 1, k: [{ t: 0, s: [0.31, 0.43, 0.96], ...ease }, { t: 60, s: [0.94, 0.28, 0.44], ...ease }, { t: 120, s: [0.02, 0.84, 0.63], ...ease }, { t: 180, s: [0.31, 0.43, 0.96] }] },
      },
      { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
    ] }],
  }],
};
