// Three repeaters: rotation (petals), animated copy count (dots), translation + fade (stairs)
const still = (k: unknown) => ({ a: 0, k });
const lin = { o: { x: [0], y: [0] }, i: { x: [1], y: [1] } };
const fill = (rgb: number[]) => ({ ty: 'fl', nm: 'fill', c: still(rgb), o: still(100), r: 1 });
const gtr = (p: number[], r: unknown = still(0)) => ({ ty: 'tr', p: still(p), a: still([0, 0]), s: still([100, 100]), r, o: still(100) });
// the repeater's own transform has two opacities: the first copy's (so) and the last one's (eo)
const rtr = (t: Record<string, unknown>) => ({ ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), so: still(100), eo: still(100), ...t });

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 120, w: 380, h: 380, nm: 'repeater', ddd: 0, assets: [],
  layers: [{
    ty: 4, nm: 'repeaters', ind: 1, ip: 0, op: 120, st: 0, sr: 1,
    ks: { a: still([0, 0]), p: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
    shapes: [
      { ty: 'gr', nm: 'petals', it: [
        { ty: 'el', nm: 'petal', p: still([0, -36]), s: still([26, 56]) },
        fill([1, 0.72, 0.01]),
        { ty: 'rp', nm: 'repeater', c: still(8), o: still(0), m: 1, tr: rtr({ r: still(45) }) },
        gtr([95, 100], { a: 1, k: [{ t: 0, s: [0], ...lin }, { t: 120, s: [45] }] }),
      ] },
      { ty: 'gr', nm: 'ring of dots', it: [
        { ty: 'el', nm: 'dot', p: still([0, -62]), s: still([22, 22]) },
        fill([0.94, 0.28, 0.44]),
        // the copy count animates (it is rounded to whole copies)
        { ty: 'rp', nm: 'repeater', c: { a: 1, k: [{ t: 0, s: [3], o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } }, { t: 60, s: [12], o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } }, { t: 120, s: [3] }] }, o: still(0), m: 1, tr: rtr({ r: still(30) }) },
        gtr([285, 100]),
      ] },
      { ty: 'gr', nm: 'stairs', it: [
        { ty: 'rc', nm: 'step', p: still([0, 0]), s: still([40, 40]), r: still(8) },
        fill([0.02, 0.84, 0.63]),
        { ty: 'rp', nm: 'repeater', c: still(6), o: still(0), m: 1, tr: rtr({ p: still([34, -22]), so: still(100), eo: still(15) }) },
        gtr([60, 310]),
      ] },
    ],
  }],
};
