// A minimal Lottie animation: header, one shape layer, one group (ellipse + fill), one keyframed position
export const animation = {
  v: '5.12.0', // format version
  fr: 60, // frames per second
  ip: 0, // in point (first frame)
  op: 120, // out point: 120 frames = 2 s
  w: 380, // canvas size in animation units
  h: 380,
  nm: 'basics',
  ddd: 0, // 2D
  assets: [],
  layers: [
    {
      ty: 4, // shape layer
      nm: 'ball',
      ind: 1,
      ip: 0,
      op: 120,
      st: 0,
      sr: 1,
      ks: {
        // layer transform: anchor, position, scale (%), rotation (deg), opacity (%)
        a: { a: 0, k: [0, 0] },
        p: {
          a: 1, // animated: k is a list of keyframes
          k: [
            { t: 0, s: [80, 190], o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } },
            { t: 60, s: [300, 190], o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } },
            { t: 120, s: [80, 190] },
          ],
        },
        s: { a: 0, k: [100, 100] },
        r: { a: 0, k: 0 },
        o: { a: 0, k: 100 },
      },
      shapes: [
        {
          ty: 'gr', // group
          nm: 'ball group',
          it: [
            { ty: 'el', nm: 'ellipse', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [120, 120] } },
            { ty: 'fl', nm: 'fill', c: { a: 0, k: [0.937, 0.278, 0.435] }, o: { a: 0, k: 100 }, r: 1 },
            // every group ends with its own transform
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
        },
      ],
    },
  ],
};
