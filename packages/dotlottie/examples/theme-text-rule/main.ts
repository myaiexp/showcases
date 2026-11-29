// A Text rule on text.json's `my_text` slot, set in a registered font
import { DotLottie, type Theme } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, codeBlock, color, select, slider } from '../../shared/controls.ts';
import { registerFonts } from '../../shared/fonts.ts';
import { rgb } from '../../shared/lottie.ts';
import { createStage } from '../../shared/stage.ts';

const WORDS = ['Hello', 'Slots', 'Themes', 'dotLottie'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'The animation has one text slot, `my_text`. The text rule restyles it; the font was registered with DotLottie.registerFont.' });
  await registerFonts();
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await lottieJson('text'), autoplay: true, loop: true }));
  const label = caption(stage, 'my_text');
  const code = codeBlock(stage, '');

  const state = { text: 'Hello', fontName: 'Caveat', fontSize: 150, fill: '#ffd166', tracking: 0 };
  const apply = (): void => {
    const theme: Theme = {
      rules: [{ id: 'my_text', type: 'Text', value: { text: state.text, fontName: state.fontName, fontSize: state.fontSize, fillColor: [...rgb(state.fill), 1], tracking: state.tracking } }],
    };
    dotLottie.setThemeData(theme);
    label.textContent = `${state.fontName} ${state.fontSize}`;
    if (code) code.textContent = JSON.stringify(theme, null, 1);
  };
  select(stage, 'text', WORDS, (v) => { state.text = v; apply(); });
  select(stage, 'font', ['Caveat', 'Kalam', 'Lora', 'Lora Italic'], (v) => { state.fontName = v; apply(); });
  slider(stage, 'size', 40, 220, 1, state.fontSize, (v) => { state.fontSize = v; apply(); });
  slider(stage, 'tracking', -100, 400, 10, state.tracking, (v) => { state.tracking = v; apply(); });
  color(stage, 'fill', state.fill, (v) => { state.fill = v; apply(); });

  dotLottie.addEventListener('load', () => {
    apply();
    if (!stage.preview) return;
    const fonts = ['Caveat', 'Kalam', 'Lora', 'Lora Italic'];
    let n = 0;
    stage.repeat(async () => {
      state.text = WORDS[n % 4]!;
      state.fontName = fonts[n++ % 4]!;
      apply();
      await stage.wait(1300);
    }, 0);
  });
  return stage.dispose;
};

export default mount;
