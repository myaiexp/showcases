// A one-layer text animation written in code, with the text document in a slot
//
// Spells out a Lottie text layer (docs: repo/docs/text.md): `fonts.list` names the faces, the
// layer's `t.d.k[0].s` is the text document, and `sid` on `t.d` makes it a slot. The box is 600×300
// and the text is centred on (300, 150) with `j: 2`, so justification and size changes stay in view.
import { animation, rgb, shapeLayer, rect, fill, group, keys, EASE, type Json } from './lottie.ts';

export interface TextDoc {
  t?: string;
  f?: string;
  s?: number;
  j?: 0 | 1 | 2;
  tr?: number;
  lh?: number;
  fc?: number[];
  sc?: number[];
  sw?: number;
}

/** The fonts `shared/fonts.ts` registers, as Lottie font-list entries. */
export const FONT_LIST = ['Caveat', 'Kalam', 'Lora', 'Lora Italic'].map((name) => ({ fName: name, fFamily: name, fStyle: 'Regular' }));

export function textLayer(doc: TextDoc, sid?: string, extra: Json = {}): Json {
  const s = { t: 'Hello', f: 'Caveat', s: 110, j: 2, tr: 0, lh: 120, ls: 0, fc: rgb('#ffd166'), ...doc };
  return {
    ty: 5, nm: 'text', ind: 1, ip: 0, op: 120, st: 0, sr: 1, ddd: 0,
    ks: { p: { a: 0, k: [300, 170] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
    t: { d: { k: [{ t: 0, s }], ...(sid ? { sid } : {}) }, p: {}, m: { g: 1, a: { a: 0, k: [0, 0] } }, a: [] },
    ...extra,
  };
}

/** The slot scene: a gently pulsing backdrop and the `title` text slot. */
export function textScene(doc: TextDoc = {}): Json {
  const pulse = keys([[0, [100, 100]], [60, [103, 103]], [120, [100, 100]]], EASE.inOut);
  return animation({
    w: 600, h: 300, fr: 60, op: 120, nm: 'text slot', fonts: { list: FONT_LIST },
    layers: [
      textLayer(doc, 'title'),
      shapeLayer('panel', [group('panel', [rect([560, 260], [0, 0], 24), fill(rgb('#232a3d'))], { s: pulse })], { p: [300, 150] }),
    ],
  });
}
