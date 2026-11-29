// Animated themes: Color rules with keyframes on the same two slots the static themes set
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { button, caption, codeBlock } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

// What t/animated_light.json says, rule by rule (the player reads the real file).
const ANIMATED_LIGHT = {
  rules: [
    { id: 'bg_color', type: 'Color', keyframes: [
      { frame: 0, value: [0.2275, 0.5255, 1], outTangent: { x: 0, y: 0 } },
      { frame: 89, value: [1, 0.8196, 0.2275], inTangent: { x: 1, y: 1 }, outTangent: { x: 0, y: 0 } } ] },
    { id: 'check_color', type: 'Color', keyframes: [
      { frame: 0, value: [1, 1, 1] },
      { frame: 89, value: [0.0078, 0.0078, 0.0078], inTangent: { x: 1, y: 1 } } ] },
  ],
};
const IDS = ['animated_light', 'animated_dark', 'animated_sky'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, background: '#cfd3dc', hint: 'Pick an animated theme: the badge colour travels from blue to the theme’s colour as the check is drawn.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await dotLottieFile('multi-themes'), themeId: IDS[0], autoplay: true, loop: true }));
  const label = caption(stage, `theme ${IDS[0]}`);
  const pick = (id: string): void => {
    dotLottie.setTheme(id);
    dotLottie.stop();
    dotLottie.play();
    label.textContent = `theme ${dotLottie.activeThemeId}`;
  };
  for (const id of IDS) button(stage, id, () => pick(id));
  codeBlock(stage, `// t/animated_light.json\n${JSON.stringify(ANIMATED_LIGHT, null, 1)}`);

  if (stage.preview) {
    let n = 1;
    dotLottie.addEventListener('load', () => stage.repeat(async () => {
      await stage.wait(2400);
      pick(IDS[n++ % IDS.length]!);
    }, 0));
  }
  return stage.dispose;
};

export default mount;
