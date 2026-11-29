// One star layer repeated, each copy with a different entry in `ef` (sliders and colours animate)
const still = (k: unknown) => ({ a: 0, k });
const ease = { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } };
const swing = (a: number, b: number) => ({ a: 1, k: [{ t: 0, s: [a], ...ease }, { t: 60, s: [b], ...ease }, { t: 120, s: [a] }] });
// effect values: { ty: 0 slider, 2 colour, 7 checkbox, 1 drop-down, 3 angle }, in the order the format lists them
const slider = (ix: number, v: unknown) => ({ ty: 0, nm: `value ${ix}`, mn: 'ADBE', ix, v: typeof v === 'object' ? v : still(v) });
const colour = (ix: number, v: number[]) => ({ ty: 2, nm: `colour ${ix}`, mn: 'ADBE', ix, v: still(v) });
const effect = (ty: number, nm: string, ef: unknown[]) => [{ ty, nm, mn: 'ADBE', ix: 1, en: 1, np: ef.length, ef }];

const star = (nm: string, ind: number, p: number[], ef: unknown[]) => ({
  ty: 4, nm, ind, ip: 0, op: 120, st: 0, sr: 1,
  ks: { a: still([0, 0]), p: still(p), s: still([100, 100]), r: still(0), o: still(100) },
  ef,
  shapes: [{ ty: 'gr', nm, it: [
    { ty: 'sr', nm: 'star', sy: 1, p: still([0, 0]), r: still(0), pt: still(5), or: still(54), os: still(0), ir: still(24), is: still(0) },
    { ty: 'fl', nm: 'fill', c: still([1, 0.72, 0.01]), o: still(100), r: 1 },
    { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
  ] }],
});

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 120, w: 380, h: 380, nm: 'effects', ddd: 0, assets: [],
  layers: [
    star('blur', 1, [70, 85], effect(29, 'Gaussian Blur', [slider(1, swing(0, 22)), slider(2, 1), slider(3, 0)])),
    star('drop shadow', 2, [190, 85], effect(25, 'Drop Shadow', [colour(1, [0, 0, 0, 1]), slider(2, 220), slider(3, 135), slider(4, swing(8, 34)), slider(5, 14)])),
    star('fill', 3, [310, 85], effect(21, 'Fill', [{ ty: 10, nm: 'mask', mn: 'ADBE', ix: 1, v: still(0) }, slider(2, 0), colour(3, [0.02, 0.84, 0.63, 1]), slider(4, 0), slider(5, 0), slider(6, 0), slider(7, swing(0, 1))])),
    star('tint', 4, [130, 270], effect(20, 'Tint', [colour(1, [0.2, 0.1, 0.5, 1]), colour(2, [0.6, 0.9, 1, 1]), slider(3, swing(0, 100))])),
    star('tritone', 5, [250, 270], effect(23, 'Tritone', [colour(1, [1, 0.95, 0.8, 1]), colour(2, [0.94, 0.28, 0.44, 1]), colour(3, [0.1, 0.05, 0.3, 1])])),
  ],
};
