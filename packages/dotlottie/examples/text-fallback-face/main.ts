// Same document twice: font 'Nobody Registered This' (fallback) and 'Lora' (registered)
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption } from '../../shared/controls.ts';
import { registerFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const line = (ind: number, y: number, font: string) => ({
  ty: 5, nm: font, ind, ip: 0, op: 120, st: 0, sr: 1, ddd: 0,
  ks: { a: { a: 0, k: [0, 0] }, p: { a: 0, k: [300, y] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
  t: { d: { k: [{ t: 0, s: { t: 'Fonts fall back', f: font, s: 70, fc: [1, 0.82, 0.4], j: 2, tr: 0, lh: 80, ls: 0 } }] }, p: {}, m: { g: 1, a: { a: 0, k: [0, 0] } }, a: [] },
});
const animation = {
  v: '5.12.0', fr: 60, ip: 0, op: 120, w: 600, h: 300, nm: 'fallback', ddd: 0, assets: [],
  fonts: { list: [{ fName: 'Nobody Registered This', fFamily: 'Nobody', fStyle: 'Regular' }, { fName: 'Lora', fFamily: 'Lora', fStyle: 'Regular' }] },
  layers: [line(1, 120, 'Nobody Registered This'), line(2, 250, 'Lora')],
};

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { width: 600, height: 300, hint: 'Top: an unregistered name. Bottom: Lora, registered with registerFont.' });
  caption(stage, 'unregistered | Lora');
  await registerFonts();
  stage.own(new DotLottie({ canvas: stage.canvas, data: animation, autoplay: true, loop: true }));
  return stage.dispose;
};

export default mount;
