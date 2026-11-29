// Three line caps on open paths, and a dashed stroke with an animated dash offset
const still = (k: unknown) => ({ a: 0, k });
const open = { c: false, v: [[0, 0], [60, 40], [120, 0]], i: [[0, 0], [0, 0], [0, 0]], o: [[0, 0], [0, 0], [0, 0]] };
const line = (nm: string, x: number, cap: number, rgb: number[]) => ({
  ty: 'gr', nm, it: [
    { ty: 'sh', nm: 'path', ks: still(open) },
    // lc: 1 butt, 2 round, 3 square; lj: 1 miter, 2 round, 3 bevel
    { ty: 'st', nm: 'stroke', c: still(rgb), o: still(100), w: still(24), lc: cap, lj: cap, ml: 4 },
    { ty: 'tr', p: still([x, 70]), a: still([60, 20]), s: still([100, 100]), r: still(0), o: still(100) },
  ],
});

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 120, w: 380, h: 380, nm: 'strokes', ddd: 0, assets: [],
  layers: [{
    ty: 4, nm: 'strokes', ind: 1, ip: 0, op: 120, st: 0, sr: 1,
    ks: { a: still([0, 0]), p: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
    shapes: [
      line('butt', 70, 1, [0.31, 0.43, 0.96]),
      line('round', 190, 2, [1, 0.72, 0.01]),
      line('square', 310, 3, [0.94, 0.28, 0.44]),
      { ty: 'gr', nm: 'dashed', it: [
        { ty: 'el', nm: 'ellipse', p: still([0, 0]), s: still([220, 150]) },
        {
          ty: 'st', nm: 'dashed stroke', c: still([0.02, 0.84, 0.63]), o: still(100), w: still(10), lc: 2, lj: 2, ml: 4,
          d: [
            { n: 'd', nm: 'dash', v: still(26) },
            { n: 'g', nm: 'gap', v: still(22) },
            // the offset entry goes last; animating it makes the dashes travel
            { n: 'o', nm: 'offset', v: { a: 1, k: [{ t: 0, s: [0], o: { x: [0], y: [0] }, i: { x: [1], y: [1] } }, { t: 120, s: [96] }] } },
          ],
        },
        { ty: 'tr', p: still([190, 270]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
      ] },
    ],
  }],
};
