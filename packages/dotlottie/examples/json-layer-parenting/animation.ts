// A null layer, and two shape layers chained to it with `parent`
const still = (k: unknown) => ({ a: 0, k });
const sway = (a: number, b: number, frames = 180) => ({
  a: 1, k: [
    { t: 0, s: [a], o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } },
    { t: frames / 2, s: [b], o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } },
    { t: frames, s: [a] },
  ],
});
const ks = (p: number[], r: unknown, a = [0, 0]) => ({ a: still(a), p: still(p), s: still([100, 100]), r, o: still(100) });
// a bar whose anchor is its top end, so it swings from there
const bar = (nm: string, ind: number, parent: number, p: number[], r: unknown, rgb: number[]) => ({
  ty: 4, nm, ind, parent, ip: 0, op: 180, st: 0, sr: 1,
  ks: ks(p, r),
  shapes: [{ ty: 'gr', nm, it: [
    { ty: 'rc', nm: 'bar', p: still([0, 60]), s: still([28, 120]), r: still(14) },
    { ty: 'ci', nm: 'unused' },
    { ty: 'fl', nm: 'fill', c: still(rgb), o: still(100), r: 1 },
    { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
  ].filter((i) => i.ty !== 'ci') }],
});

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 180, w: 380, h: 380, nm: 'parenting', ddd: 0, assets: [],
  layers: [
    // children first: layers earlier in the list draw on top
    bar('lower bar', 1, 2, [0, 120], sway(-30, 30), [0.94, 0.28, 0.44]), // parent 2: hangs from the upper bar's end
    bar('upper bar', 2, 3, [0, 0], sway(10, -10), [1, 0.72, 0.01]), // parent 3: hangs from the controller
    { ty: 3, nm: 'controller', ind: 3, ip: 0, op: 180, st: 0, sr: 1, ks: ks([190, 70], sway(-25, 25)) },
    {
      ty: 4, nm: 'pivot', ind: 4, ip: 0, op: 180, st: 0, sr: 1, ks: ks([190, 70], still(0)),
      shapes: [{ ty: 'gr', nm: 'pivot', it: [
        { ty: 'el', nm: 'pin', p: still([0, 0]), s: still([30, 30]) },
        { ty: 'fl', nm: 'fill', c: still([0.31, 0.43, 0.96]), o: still(100), r: 1 },
        { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
      ] }],
    },
  ],
};
