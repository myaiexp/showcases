// Three dots, one distance, three easing curves written as keyframe handles
type Handle = { x: number[]; y: number[] };
const dot = (name: string, ind: number, y: number, rgb: number[], out: Handle, into: Handle) => ({
  ty: 4, nm: name, ind, ip: 0, op: 180, st: 0, sr: 1,
  ks: {
    a: { a: 0, k: [0, 0] },
    p: {
      a: 1,
      k: [
        // `o` leaves this keyframe, `i` arrives at the next one: (x1, y1) and (x2, y2) of the bezier
        { t: 0, s: [60, y], o: out, i: into },
        { t: 80, s: [320, y], o: out, i: into },
        { t: 100, s: [320, y] }, // rests for 20 frames
      ],
    },
    s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 },
  },
  shapes: [{ ty: 'gr', nm: name, it: [
    { ty: 'el', nm: 'dot', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [44, 44] } },
    { ty: 'fl', nm: 'fill', c: { a: 0, k: rgb }, o: { a: 0, k: 100 }, r: 1 },
    { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
  ] }],
});

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 100, w: 380, h: 380, nm: 'easing', ddd: 0, assets: [],
  layers: [
    dot('linear', 1, 95, [0.31, 0.43, 0.96], { x: [0], y: [0] }, { x: [1], y: [1] }),
    dot('ease in-out', 2, 190, [1, 0.72, 0.01], { x: [0.42], y: [0] }, { x: [0.58], y: [1] }),
    // a y of 1.56 overshoots the end value before settling
    dot('back out', 3, 285, [0.94, 0.28, 0.44], { x: [0.34], y: [1.56] }, { x: [0.64], y: [1] }),
  ],
};
