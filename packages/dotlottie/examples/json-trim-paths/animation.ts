// Trim path on an open curve (end animates 0 → 100) and on a circle (start, end and offset move)
const still = (k: unknown) => ({ a: 0, k });
const ease = { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } };
const lin = { o: { x: [0], y: [0] }, i: { x: [1], y: [1] } };
const stroke = (rgb: number[], w: number) => ({ ty: 'st', nm: 'stroke', c: still(rgb), o: still(100), w: still(w), lc: 2, lj: 2, ml: 4 });
const tr = (p: number[]) => ({ ty: 'tr', p: still(p), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) });
const wave = {
  c: false,
  v: [[-80, 60], [-30, -70], [30, 70], [80, -60]],
  i: [[0, 0], [-30, 0], [-30, 0], [-30, 0]],
  o: [[30, 0], [30, 0], [30, 0], [0, 0]],
};

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 150, w: 380, h: 380, nm: 'trim', ddd: 0, assets: [],
  layers: [{
    ty: 4, nm: 'trim', ind: 1, ip: 0, op: 150, st: 0, sr: 1,
    ks: { a: still([0, 0]), p: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
    shapes: [
      { ty: 'gr', nm: 'wave', it: [
        { ty: 'sh', nm: 'path', ks: still(wave) },
        { ty: 'tm', nm: 'trim', m: 1, s: still(0), o: still(0), e: { a: 1, k: [{ t: 0, s: [0], ...ease }, { t: 75, s: [100], ...ease }, { t: 100, s: [100], ...ease }, { t: 150, s: [0] }] } },
        stroke([0.02, 0.84, 0.63], 14),
        tr([100, 190]),
      ] },
      { ty: 'gr', nm: 'ring', it: [
        { ty: 'el', nm: 'ellipse', p: still([0, 0]), s: still([150, 150]) },
        {
          ty: 'tm', nm: 'trim', m: 1,
          s: { a: 1, k: [{ t: 0, s: [0], ...ease }, { t: 75, s: [60], ...ease }, { t: 150, s: [0] }] },
          e: { a: 1, k: [{ t: 0, s: [20], ...ease }, { t: 75, s: [80], ...ease }, { t: 150, s: [20] }] },
          o: { a: 1, k: [{ t: 0, s: [0], ...lin }, { t: 150, s: [360] }] },
        },
        stroke([0.94, 0.28, 0.44], 18),
        tr([275, 190]),
      ] },
    ],
  }],
};
