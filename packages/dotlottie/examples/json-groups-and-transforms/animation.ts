// A group inside a group, each turning; plus a skew (sk) and skew axis (sa) on a sibling group
const still = (k: unknown) => ({ a: 0, k });
const lin = { o: { x: [0], y: [0] }, i: { x: [1], y: [1] } };
const spin = (from: number, to: number, frames = 180) => ({ a: 1, k: [{ t: 0, s: [from], ...lin }, { t: frames, s: [to] }] });
const fill = (rgb: number[]) => ({ ty: 'fl', nm: 'fill', c: still(rgb), o: still(100), r: 1 });

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 180, w: 380, h: 380, nm: 'groups', ddd: 0, assets: [],
  layers: [{
    ty: 4, nm: 'groups', ind: 1, ip: 0, op: 180, st: 0, sr: 1,
    ks: { a: still([0, 0]), p: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
    shapes: [
      { ty: 'gr', nm: 'outer', it: [
        // items listed first draw on top: the inner group goes before the frame
        { ty: 'gr', nm: 'inner', it: [
          { ty: 'rc', nm: 'inner', p: still([0, 0]), s: still([110, 110]), r: still(16) },
          fill([1, 0.72, 0.01]),
          // the inner group counter-rotates inside the outer one
          { ty: 'tr', p: still([30, 0]), a: still([0, 0]), s: still([100, 100]), r: spin(0, -720), o: still(100) },
        ] },
        { ty: 'rc', nm: 'frame', p: still([0, 0]), s: still([200, 200]), r: still(30) },
        fill([0.31, 0.43, 0.96]),
        // outer transform: position, anchor, scale pulses, rotation
        { ty: 'tr', p: still([135, 150]), a: still([0, 0]), s: { a: 1, k: [{ t: 0, s: [100, 100], o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } }, { t: 90, s: [70, 70], o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } }, { t: 180, s: [100, 100] }] }, r: spin(0, 360), o: still(100) },
      ] },
      { ty: 'gr', nm: 'skewed', it: [
        { ty: 'rc', nm: 'bar', p: still([0, 0]), s: still([70, 150]), r: still(6) },
        fill([0.94, 0.28, 0.44]),
        { ty: 'tr', p: still([290, 190]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100), sk: { a: 1, k: [{ t: 0, s: [-25], o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } }, { t: 90, s: [25], o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } }, { t: 180, s: [-25] }] }, sa: still(0) },
      ] },
    ],
  }],
};
