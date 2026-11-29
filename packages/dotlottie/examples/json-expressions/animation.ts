// Properties whose value comes from an expression string in `x` instead of from keyframes
const still = (k: unknown, x?: string) => ({ a: 0, k, ...(x ? { x } : {}) });
const lin = { o: { x: [0], y: [0] }, i: { x: [1], y: [1] } };
const box = (nm: string, ind: number, rgb: number[], ks: Record<string, unknown>) => ({
  ty: 4, nm, ind, ip: 0, op: 120, st: 0, sr: 1,
  ks: { a: still([0, 0]), p: still([190, 190]), s: still([100, 100]), r: still(0), o: still(100), ...ks },
  shapes: [{ ty: 'gr', nm, it: [
    { ty: 'rc', nm: 'rect', p: still([0, 0]), s: still([76, 76]), r: still(14) },
    { ty: 'fl', nm: 'fill', c: still(rgb), o: still(100), r: 1 },
    { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) },
  ] }],
});

export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 120, w: 380, h: 380, nm: 'expressions', ddd: 0, assets: [],
  layers: [
    // `time` is in seconds: one lap every 4 s
    box('time', 1, [0.31, 0.43, 0.96], { p: still([95, 95]), r: still(0, 'var $bm_rt;\n$bm_rt = time * 90;') }),
    // `value` is the keyframed/static value the expression starts from
    box('value', 2, [1, 0.72, 0.01], {
      p: still([270, 95], 'var $bm_rt = [];\n$bm_rt[0] = value[0] + Math.cos(2 * Math.PI * time) * 40;\n$bm_rt[1] = value[1];'),
    }),
    // ease(t, tMin, tMax, value1, value2): a smooth slide out and back every 2 s
    box('ease', 3, [0.94, 0.28, 0.44], {
      p: still([95, 285], 'var t = time % 2;\nvar $bm_rt = t < 1 ? ease(t, 0, 1, [60, 285], [130, 285]) : ease(t, 1, 2, [130, 285], [60, 285]);'),
    }),
    // keyframes plus loopOut: the 30-frame swing repeats forever
    box('loopOut', 4, [0.02, 0.84, 0.63], {
      p: still([285, 285]),
      r: { a: 1, k: [{ t: 0, s: [-30], ...lin }, { t: 30, s: [30] }], x: "var $bm_rt = loopOut('pingpong');" },
    }),
  ],
};
