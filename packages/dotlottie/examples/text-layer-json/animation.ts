// One text layer; the text document and the font list are the whole story
export const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 120, w: 600, h: 300, nm: 'text layer', ddd: 0, assets: [],
  // every face a text document names with `f` must appear here
  fonts: { list: [{ fName: 'ShowcaseSans', fFamily: 'Showcase Sans', fStyle: 'Regular' }] },
  layers: [{
    ty: 5, // text layer
    nm: 'greeting', ind: 1, ip: 0, op: 120, st: 0, sr: 1, ddd: 0,
    ks: {
      a: { a: 0, k: [0, 0] },
      // with `j: 2` (centre) the layer position is the middle of each line
      p: { a: 0, k: [300, 120] },
      s: { a: 1, k: [{ t: 0, s: [96, 96], o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } }, { t: 60, s: [104, 104], o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } }, { t: 120, s: [96, 96] }] },
      r: { a: 0, k: 0 },
      o: { a: 0, k: 100 },
    },
    t: {
      d: {
        k: [{
          t: 0, // text documents are keyframed in steps: this one applies from frame 0
          s: {
            t: 'Hello,\rLottie text', // \r separates lines
            f: 'ShowcaseSans', // matches fonts.list[].fName
            s: 64, // font size
            fc: [1, 0.82, 0.4], // fill colour
            j: 2, // 0 left, 1 right, 2 centre
            tr: 40, // tracking, 1/1000 em
            lh: 76, // line height
            ls: 0, // baseline shift
          },
        }],
      },
      p: {}, // follow-path options (unused)
      m: { g: 1, a: { a: 0, k: [0, 0] } }, // alignment grouping
      a: [], // text animators (none)
    },
  }],
};
