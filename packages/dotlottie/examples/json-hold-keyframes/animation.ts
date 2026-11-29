// Hold keyframes (h: 1) on the left square; ordinary eased keyframes on the right
const eased = { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } };
const colours = [[0.31, 0.43, 0.96], [1, 0.72, 0.01], [0.94, 0.28, 0.44], [0.02, 0.84, 0.63]];
const stepsAt = [0, 30, 60, 90];

const square = (name: string, ind: number, x: number, hold: boolean) => ({
  ty: 4, nm: name, ind, ip: 0, op: 120, st: 0, sr: 1,
  ks: {
    a: { a: 0, k: [0, 0] },
    p: {
      a: 1,
      k: [
        ...stepsAt.map((t, n) => ({ t, s: [x, 70 + n * 80], ...(hold ? { h: 1 } : eased) })),
        { t: 120, s: [x, 70] },
      ],
    },
    s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 },
  },
  shapes: [{ ty: 'gr', nm: name, it: [
    { ty: 'rc', nm: 'rect', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [90, 60] }, r: { a: 0, k: 12 } },
    {
      ty: 'fl', nm: 'fill', o: { a: 0, k: 100 }, r: 1,
      c: { a: 1, k: [...stepsAt.map((t, n) => ({ t, s: colours[n], ...(hold ? { h: 1 } : eased) })), { t: 120, s: colours[0] }] },
    },
    { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
  ] }],
});

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 120, w: 380, h: 380, nm: 'hold', ddd: 0, assets: [],
  layers: [square('hold', 1, 100, true), square('eased', 2, 280, false)],
};
