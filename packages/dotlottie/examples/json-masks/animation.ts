// A gradient panel with two masks: add (morphing) and subtract (growing)
const still = (k: unknown) => ({ a: 0, k });
const ease = { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } };
const zero4 = [[0, 0], [0, 0], [0, 0], [0, 0]];
const quad = (x: number, y: number, w: number, h: number) => ({ c: true, v: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], i: zero4, o: zero4 });
const K = 0.5523;
const round = (cx: number, cy: number, r: number) => ({
  c: true, v: [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]],
  i: [[-r * K, 0], [0, -r * K], [r * K, 0], [0, r * K]], o: [[r * K, 0], [0, r * K], [-r * K, 0], [0, -r * K]],
});

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 180, w: 380, h: 380, nm: 'masks', ddd: 0, assets: [],
  layers: [{
    ty: 4, nm: 'panel', ind: 1, ip: 0, op: 180, st: 0, sr: 1,
    hasMask: true, // the layer carries masksProperties
    masksProperties: [
      {
        nm: 'add: a rectangle that becomes a circle', mode: 'a', inv: false, o: still(100), x: still(0),
        pt: { a: 1, k: [{ t: 0, s: [quad(60, 60, 260, 260)], ...ease }, { t: 90, s: [round(190, 190, 150)], ...ease }, { t: 180, s: [quad(60, 60, 260, 260)] }] },
      },
      {
        nm: 'subtract: a hole that grows', mode: 's', inv: false, o: still(100),
        x: { a: 1, k: [{ t: 0, s: [0], ...ease }, { t: 90, s: [30], ...ease }, { t: 180, s: [0] }] }, // expansion in px
        pt: still(round(190, 190, 40)),
      },
    ],
    ks: { a: still([0, 0]), p: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
    shapes: [{ ty: 'gr', nm: 'panel', it: [
      { ty: 'rc', nm: 'rect', p: still([190, 190]), s: still([380, 380]), r: still(0) },
      {
        ty: 'gf', nm: 'gradient', t: 1, o: still(100), r: 1, s: still([0, 0]), e: still([380, 380]),
        g: { p: 3, k: still([0, 0.31, 0.43, 0.96, 0.5, 0.94, 0.28, 0.44, 1, 1, 0.72, 0.01]) },
      },
      { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
    ] }],
  }],
};
