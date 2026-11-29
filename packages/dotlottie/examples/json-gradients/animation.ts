// Three gradients: linear fill, radial fill (animated end point) and a linear stroke
const still = (k: unknown) => ({ a: 0, k });
const ease = { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } };
// g.k is [offset, r, g, b, offset, r, g, b, …]; g.p says how many stops there are
const stops = (list: [number, number[]][]) => ({ p: list.length, k: still(list.flatMap(([at, [r, g, b]]) => [at, r, g, b])) });
const group = (nm: string, items: unknown[], p: number[]) => ({
  ty: 'gr', nm, it: [...items, { ty: 'tr', p: still(p), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) }],
});

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 120, w: 380, h: 380, nm: 'gradients', ddd: 0, assets: [],
  layers: [{
    ty: 4, nm: 'gradients', ind: 1, ip: 0, op: 120, st: 0, sr: 1,
    ks: { a: still([0, 0]), p: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
    shapes: [
      group('linear fill', [
        { ty: 'rc', nm: 'rect', p: still([0, 0]), s: still([300, 100]), r: still(18) },
        {
          ty: 'gf', nm: 'linear', t: 1, o: still(100), r: 1,
          // start and end are in the group's own space; the sweep moves from left to right and back
          s: { a: 1, k: [{ t: 0, s: [-150, 0], ...ease }, { t: 60, s: [0, -50], ...ease }, { t: 120, s: [-150, 0] }] },
          e: still([150, 0]),
          g: stops([[0, [0.31, 0.43, 0.96]], [0.5, [0.94, 0.28, 0.44]], [1, [1, 0.72, 0.01]]]),
        },
      ], [190, 80]),
      group('radial fill', [
        { ty: 'el', nm: 'ellipse', p: still([0, 0]), s: still([150, 150]) },
        {
          ty: 'gf', nm: 'radial', t: 2, o: still(100), r: 1, s: still([0, 0]),
          e: { a: 1, k: [{ t: 0, s: [75, 0], ...ease }, { t: 60, s: [40, 0], ...ease }, { t: 120, s: [75, 0] }] },
          h: still(60), a: still(0), // highlight length (% of the radius) and angle
          g: stops([[0, [1, 1, 1]], [0.4, [0.02, 0.84, 0.63]], [1, [0.05, 0.2, 0.3]]]),
        },
      ], [100, 255]),
      group('gradient stroke', [
        { ty: 'el', nm: 'ellipse', p: still([0, 0]), s: still([140, 140]) },
        {
          ty: 'gs', nm: 'stroke', t: 1, o: still(100), w: still(22), lc: 2, lj: 2, ml: 4, s: still([-70, -70]), e: still([70, 70]),
          g: stops([[0, [1, 0.72, 0.01]], [1, [0.94, 0.28, 0.44]]]),
        },
      ], [280, 255]),
    ],
  }],
};
