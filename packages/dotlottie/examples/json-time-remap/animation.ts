// The same two-second spinner twice; the lower layer has a `tm` property that bends its time
const still = (k: unknown) => ({ a: 0, k });
const lin = { o: { x: [0], y: [0] }, i: { x: [1], y: [1] } };

const spinner = {
  id: 'spinner',
  nm: 'spinner',
  layers: [{
    ty: 4, nm: 'spinner', ind: 1, ip: 0, op: 240, st: 0, sr: 1,
    ks: { a: still([0, 0]), p: still([100, 100]), s: still([100, 100]), r: { a: 1, k: [{ t: 0, s: [0], ...lin }, { t: 120, s: [360] }] }, o: still(100) },
    shapes: [{ ty: 'gr', nm: 'spinner', it: [
      { ty: 'rc', nm: 'bar', p: still([0, -50]), s: still([22, 100]), r: still(11) },
      { ty: 'fl', nm: 'fill', c: still([1, 0.72, 0.01]), o: still(100), r: 1 },
      { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
    ] }],
  }],
};
const layer = (ind: number, y: number, extra: Record<string, unknown> = {}) => ({
  ty: 0, nm: `spinner ${ind}`, ind, refId: 'spinner', w: 200, h: 200, ip: 0, op: 240, st: 0, sr: 1,
  ks: { a: still([100, 100]), p: still([190, y]), s: still([70, 70]), r: still(0), o: still(100) },
  ...extra,
});

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 240, w: 380, h: 380, nm: 'time remap', ddd: 0, assets: [spinner],
  layers: [
    layer(1, 95),
    layer(2, 285, {
      // tm is a property in SECONDS of the precomp: frame 0 → 0 s, 60 → 2 s (double speed), 120 → 1 s, 180 → 1 s, 240 → 2 s
      tm: { a: 1, k: [
        { t: 0, s: [0], ...lin }, { t: 60, s: [2], ...lin }, { t: 120, s: [1], ...lin }, { t: 180, s: [1], ...lin }, { t: 240, s: [2] },
      ] },
    }),
  ],
};
