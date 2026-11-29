// Four text layers, one registered font each; registerFonts() calls DotLottie.registerFont for every face
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { FONTS, registerFonts, type FontName } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const NAMES = Object.keys(FONTS) as FontName[];
const COLOURS = [[1, 0.82, 0.4], [0.4, 0.9, 1], [1, 0.5, 0.6], [0.6, 1, 0.7]];

// Each name in `fonts.list` is the name that was passed to registerFont.
const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 120, w: 600, h: 400, nm: 'fonts', ddd: 0, assets: [],
  fonts: { list: NAMES.map((name) => ({ fName: name, fFamily: name, fStyle: 'Regular' })) },
  layers: NAMES.map((name, i) => ({
    ty: 5, nm: name, ind: i + 1, ip: 0, op: 120, st: 0, sr: 1, ddd: 0,
    ks: { a: { a: 0, k: [0, 0] }, p: { a: 0, k: [300, 85 + i * 90] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
    t: { d: { k: [{ t: 0, s: { t: name === 'Lora Italic' ? 'Lora Italic, quick fox' : `${name}, quick fox`, f: name, s: 54, fc: COLOURS[i], j: 2, tr: 0, lh: 60, ls: 0 } }] }, p: {}, m: { g: 1, a: { a: 0, k: [0, 0] } }, a: [] },
  })),
};

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { width: 600, height: 400, hint: 'Caveat, Kalam, Lora and Lora Italic (all open fonts) registered before the animation loads.' });
  caption(stage, 'DotLottie.registerFont');
  await registerFonts(); // awaits registerFont() for each of the four faces
  stage.own(new DotLottie({ canvas: stage.canvas, data: animation, autoplay: true, loop: true }));
  codeBlock(stage, `await DotLottie.registerFont('Caveat', bytes)  // → true for TrueType/OpenType\n${JSON.stringify(animation.fonts)}`);
  return stage.dispose;
};

export default mount;
