// text.json (font: Impact, not available) given a registered family through its text slot
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, readout, select } from '../../shared/controls.ts';
import { registerFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const FAMILIES = ['Impact', 'Caveat', 'Kalam', 'Lora', 'Lora Italic'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { width: 460, height: 340, hint: '"Impact" is the file’s own font name: nothing is registered under it, so the fallback face draws it.' });
  await registerFonts();
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await lottieJson('text'), autoplay: true, loop: true }));
  const label = caption(stage, 'f: Impact');
  const out = readout(stage);
  const font = (f: string): void => {
    dotLottie.setTextSlot('my_text', { f, s: f === 'Impact' ? 200 : 170 });
    label.textContent = `setTextSlot('my_text', { f: '${f}' })`;
    if (out) out.textContent = `getSlot('my_text') → ${JSON.stringify(dotLottie.getSlot('my_text'))}`;
  };
  select(stage, 'font f', FAMILIES, font);
  button(stage, 'new words', () => dotLottie.setTextSlot('my_text', { t: ['Text', 'Fonts', 'Lottie'][Math.floor(Math.random() * 3)] }));

  if (stage.preview) {
    let n = 0;
    dotLottie.addEventListener('load', () => stage.repeat(async () => {
      font(FAMILIES[n++ % FAMILIES.length]!);
      await stage.wait(1300);
    }, 0));
  }
  return stage.dispose;
};

export default mount;
