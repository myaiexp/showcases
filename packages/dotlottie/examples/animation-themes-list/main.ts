// manifest.animations[].themes and initialTheme, with theme files in t/
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, codeBlock } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import { zipDotLottie } from '../../shared/zip.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  // test.json has two colour slots, c0 and c1; each theme sets both.
  const data = zipDotLottie({
    'manifest.json': {
      version: '2',
      generator: 'showcases',
      animations: [{ id: 'test', initialTheme: 'warm', themes: ['warm', 'cool'] }],
      themes: [{ id: 'warm', name: 'Warm' }, { id: 'cool', name: 'Cool' }],
    },
    'a/test.json': await lottieJson('test'),
    't/warm.json': { rules: [{ id: 'c0', type: 'Color', value: [1, 0.45, 0.2] }, { id: 'c1', type: 'Color', value: [1, 0.85, 0.3] }] },
    't/cool.json': { rules: [{ id: 'c0', type: 'Color', value: [0.2, 0.6, 1] }, { id: 'c1', type: 'Color', value: [0.3, 0.95, 0.85] }] },
  });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const label = caption(stage, '');
  const show = (): void => {
    label.textContent = `activeThemeId ${dotLottie.activeThemeId}`;
  };
  dotLottie.addEventListener('load', () => {
    show();
    codeBlock(stage, JSON.stringify(dotLottie.manifest?.animations, null, 2));
  });
  const use = (id: string): void => {
    dotLottie.setTheme(id);
    show();
  };
  button(stage, 'setTheme("warm")', () => use('warm'));
  button(stage, 'setTheme("cool")', () => use('cool'));

  if (stage.preview) {
    let n = 0;
    stage.repeat(async () => {
      await stage.wait(1800);
      if (dotLottie.isLoaded) use(n++ % 2 ? 'warm' : 'cool');
    }, 0);
  }
  return stage.dispose;
};

export default mount;
