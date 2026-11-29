// A square (or star) in each group followed by a modifier whose amount animates
const still = (k: unknown) => ({ a: 0, k });
const ease = { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } };
const swing = (a: number, b: number) => ({ a: 1, k: [{ t: 0, s: [a], ...ease }, { t: 60, s: [b], ...ease }, { t: 120, s: [a] }] });
const fill = (rgb: number[]) => ({ ty: 'fl', nm: 'fill', c: still(rgb), o: still(100), r: 1 });
const at = (p: number[]) => ({ ty: 'tr', p: still(p), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) });
const square = { ty: 'rc', nm: 'square', p: still([0, 0]), s: still([110, 110]), r: still(0) };
const star = { ty: 'sr', nm: 'star', sy: 1, p: still([0, 0]), r: still(0), pt: still(5), or: still(62), os: still(0), ir: still(30), is: still(0) };

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 120, w: 380, h: 380, nm: 'modifiers', ddd: 0, assets: [],
  layers: [{
    ty: 4, nm: 'modifiers', ind: 1, ip: 0, op: 120, st: 0, sr: 1,
    ks: { a: still([0, 0]), p: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
    shapes: [
      // rounded corners: r is a radius in px
      { ty: 'gr', nm: 'rounded corners', it: [square, { ty: 'rd', nm: 'round', r: swing(0, 55) }, fill([0.31, 0.43, 0.96]), at([100, 100])] },
      // pucker/bloat: a is a percentage, negative blooms
      { ty: 'gr', nm: 'pucker bloat', it: [star, { ty: 'pb', nm: 'pucker', a: swing(-60, 60) }, fill([1, 0.72, 0.01]), at([280, 100])] },
      // zig-zag: r ridges per segment, s size, pt 1 corner / 2 smooth
      { ty: 'gr', nm: 'zig zag', it: [square, { ty: 'zz', nm: 'zig zag', r: swing(2, 7), s: swing(4, 14), pt: still(1) }, { ty: 'st', nm: 'stroke', c: still([0.94, 0.28, 0.44]), o: still(100), w: still(8), lc: 2, lj: 2, ml: 4 }, at([100, 280])] },
      // offset path: a grows or shrinks the outline; lj line join, ml miter limit
      { ty: 'gr', nm: 'offset path', it: [star, { ty: 'op', nm: 'offset', a: swing(-14, 14), lj: 2, ml: 4 }, fill([0.02, 0.84, 0.63]), at([280, 280])] },
    ],
  }],
};
