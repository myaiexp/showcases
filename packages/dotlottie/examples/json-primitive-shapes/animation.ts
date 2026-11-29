// el, rc and sr (star, polygon) shapes, each with a fill, in four groups
const still = (k: number | number[]) => ({ a: 0, k });
const fill = (rgb: number[]) => ({ ty: 'fl', nm: 'fill', c: still(rgb), o: still(100), r: 1 });
const tr = (p: number[], rotation: unknown = still(0)) => ({ ty: 'tr', p: still(p), a: still([0, 0]), s: still([100, 100]), r: rotation, o: still(100) });
const spin = (deg: number) => ({ a: 1, k: [{ t: 0, s: [0], o: { x: [0], y: [0] }, i: { x: [1], y: [1] } }, { t: 180, s: [deg] }] });

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 180, w: 380, h: 380, nm: 'primitives', ddd: 0, assets: [],
  layers: [{
    ty: 4, nm: 'shapes', ind: 1, ip: 0, op: 180, st: 0, sr: 1,
    ks: { a: still([0, 0]), p: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
    shapes: [
      // ellipse: p = centre, s = [width, height]
      { ty: 'gr', nm: 'ellipse', it: [{ ty: 'el', nm: 'ellipse', p: still([0, 0]), s: still([130, 90]) }, fill([0.31, 0.43, 0.96]), tr([105, 105])] },
      // rectangle: r = corner radius
      { ty: 'gr', nm: 'rect', it: [{ ty: 'rc', nm: 'rect', p: still([0, 0]), s: still([110, 110]), r: still(28) }, fill([1, 0.72, 0.01]), tr([275, 105], spin(90))] },
      // sy 1 = star: pt points, or / ir outer and inner radius
      { ty: 'gr', nm: 'star', it: [{ ty: 'sr', nm: 'star', sy: 1, p: still([0, 0]), r: still(0), pt: still(5), or: still(62), os: still(0), ir: still(28), is: still(0) }, fill([0.94, 0.28, 0.44]), tr([105, 275], spin(-72))] },
      // sy 2 = polygon: only the outer radius counts; os rounds the corners
      { ty: 'gr', nm: 'polygon', it: [{ ty: 'sr', nm: 'polygon', sy: 2, p: still([0, 0]), r: still(0), pt: still(6), or: still(60), os: still(20) }, fill([0.02, 0.84, 0.63]), tr([275, 275], spin(60))] },
    ],
  }],
};
