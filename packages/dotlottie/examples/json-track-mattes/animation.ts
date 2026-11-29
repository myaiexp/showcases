// Four matte modes: each pair is a matte layer (td) listed directly above its target layer (tt)
const still = (k: unknown) => ({ a: 0, k });
const lin = { o: { x: [0], y: [0] }, i: { x: [1], y: [1] } };
const ks = (p: number[], r: unknown = still(0)) => ({ a: still([0, 0]), p: still(p), s: still([100, 100]), r, o: still(100) });
const tr = { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) };

let ind = 1;
const pair = (x: number, y: number, mode: number) => {
  const matte = ind++;
  const target = ind++;
  return [
    {
      // the matte: a spinning star with half-transparent grey on it, so luma and alpha differ
      ty: 4, nm: `matte ${mode}`, ind: matte, td: 1, ip: 0, op: 120, st: 0, sr: 1,
      ks: ks([x, y], { a: 1, k: [{ t: 0, s: [0], ...lin }, { t: 120, s: [72] }] }),
      shapes: [{ ty: 'gr', nm: 'star', it: [
        { ty: 'sr', nm: 'star', sy: 1, p: still([0, 0]), r: still(0), pt: still(5), or: still(70), os: still(0), ir: still(32), is: still(0) },
        { ty: 'fl', nm: 'fill', c: still([0.4, 0.4, 0.4]), o: still(100), r: 1 },
        tr,
      ] }],
    },
    {
      // the target: a gradient square shown only where the matte says so
      ty: 4, nm: `target ${mode}`, ind: target, tt: mode, tp: matte, ip: 0, op: 120, st: 0, sr: 1,
      ks: ks([x, y]),
      shapes: [{ ty: 'gr', nm: 'gradient', it: [
        { ty: 'rc', nm: 'rect', p: still([0, 0]), s: still([160, 160]), r: still(0) },
        { ty: 'gf', nm: 'gradient', t: 1, o: still(100), r: 1, s: still([-80, -80]), e: still([80, 80]), g: { p: 2, k: still([0, 1, 0.72, 0.01, 1, 0.94, 0.28, 0.44]) } },
        tr,
      ] }],
    },
  ];
};

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 120, w: 380, h: 380, nm: 'mattes', ddd: 0, assets: [],
  layers: [...pair(95, 95, 1), ...pair(285, 95, 2), ...pair(95, 285, 3), ...pair(285, 285, 4)],
};
