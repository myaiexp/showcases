// One precomposition in `assets`, four layers that refer to it with refId, started 20 frames apart
const still = (k: unknown) => ({ a: 0, k });
const lin = { o: { x: [0], y: [0] }, i: { x: [1], y: [1] } };
const ease = { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } };

// The asset: a badge that turns and breathes over 120 frames
const badge = {
  id: 'badge',
  nm: 'badge',
  layers: [{
    ty: 4, nm: 'badge', ind: 1, ip: 0, op: 240, st: 0, sr: 1,
    ks: { a: still([0, 0]), p: still([50, 50]), s: { a: 1, k: [{ t: 0, s: [100, 100], ...ease }, { t: 60, s: [78, 78], ...ease }, { t: 120, s: [100, 100] }] }, r: { a: 1, k: [{ t: 0, s: [0], ...lin }, { t: 120, s: [360] }] }, o: still(100) },
    shapes: [{ ty: 'gr', nm: 'badge', it: [
      { ty: 'sr', nm: 'star', sy: 1, p: still([0, 0]), r: still(0), pt: still(6), or: still(46), os: still(0), ir: still(26), is: still(0) },
      { ty: 'fl', nm: 'fill', c: still([1, 0.72, 0.01]), o: still(100), r: 1 },
      { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
    ] }],
  }],
};

const instance = (ind: number, x: number, y: number, start: number, scale: number) => ({
  ty: 0, // precomposition layer
  nm: `badge ${ind}`, ind, refId: 'badge', w: 100, h: 100,
  ip: start, op: 180, // visible from its start time on
  st: start, // start time: the precomp's own frame 0 happens here
  sr: 1,
  ks: { a: still([50, 50]), p: still([x, y]), s: still([scale, scale]), r: still(0), o: still(100) },
});

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 180, w: 380, h: 380, nm: 'precomps', ddd: 0,
  assets: [badge],
  layers: [instance(1, 100, 100, 0, 100), instance(2, 280, 100, 20, 100), instance(3, 100, 280, 40, 100), instance(4, 280, 280, 60, 140)],
};
