// A backdrop panel and a disc with a different `bm` in each of six cells
const still = (k: unknown) => ({ a: 0, k });
const ease = { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } };
const tr = { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) };
const ks = (p: number[], extra: Record<string, unknown> = {}) => ({ a: still([0, 0]), p: still(p), s: still([100, 100]), r: still(0), o: still(100), ...extra });
const MODES = [0, 1, 2, 3, 4, 5];

const cell = (n: number, x: number, y: number) => [
  {
    ty: 4, nm: `disc bm ${MODES[n]}`, ind: 2 * n + 1,
    bm: MODES[n], // the blend mode of this layer
    ip: 0, op: 120, st: 0, sr: 1,
    ks: ks([x, y], { p: { a: 1, k: [{ t: 0, s: [x - 10, y], ...ease }, { t: 60, s: [x + 10, y], ...ease }, { t: 120, s: [x - 20, y] }] } }),
    shapes: [{ ty: 'gr', nm: 'disc', it: [
      { ty: 'el', nm: 'disc', p: still([0, 0]), s: still([90, 90]) },
      { ty: 'gf', nm: 'warm', t: 2, o: still(100), r: 1, s: still([0, 0]), e: still([45, 0]), h: still(0), a: still(0), g: { p: 2, k: still([0, 1, 0.72, 0.01, 1, 0.94, 0.28, 0.44]) } },
      tr,
    ] }],
  },
  {
    ty: 4, nm: `backdrop ${n}`, ind: 2 * n + 2, ip: 0, op: 120, st: 0, sr: 1, ks: ks([x, y]),
    shapes: [{ ty: 'gr', nm: 'backdrop', it: [
      { ty: 'rc', nm: 'rect', p: still([0, 0]), s: still([110, 110]), r: still(10) },
      { ty: 'gf', nm: 'cool', t: 1, o: still(100), r: 1, s: still([-55, -55]), e: still([55, 55]), g: { p: 2, k: still([0, 0.02, 0.84, 0.63, 1, 0.31, 0.43, 0.96]) } },
      tr,
    ] }],
  },
];

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 120, w: 380, h: 380, nm: 'blend modes', ddd: 0, assets: [],
  layers: [...cell(0, 65, 105), ...cell(1, 190, 105), ...cell(2, 315, 105), ...cell(3, 65, 265), ...cell(4, 190, 265), ...cell(5, 315, 265)],
};
