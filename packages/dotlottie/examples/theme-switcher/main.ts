// setTheme, activeThemeId and resetTheme on a .lottie that packs six themes
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { button, caption, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const IDS = ['dark', 'sky', 'light', 'animated_dark', 'animated_sky', 'animated_light'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, background: '#cfd3dc', hint: 'Each button calls setTheme with a theme id from the manifest.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await dotLottieFile('multi-themes'), autoplay: true, loop: true }));
  const label = caption(stage, 'no theme');
  const out = readout(stage);

  const show = (what: string, ok?: boolean): void => {
    label.textContent = `activeThemeId: ${dotLottie.activeThemeId ?? 'none'}`;
    if (out) out.textContent = `${what}${ok === undefined ? '' : ` → ${ok}`}   activeThemeId = ${dotLottie.activeThemeId}`;
  };
  for (const id of IDS) button(stage, id, () => show(`setTheme('${id}')`, dotLottie.setTheme(id)));
  button(stage, 'unknown id', () => show("setTheme('nope')", dotLottie.setTheme('nope')));
  button(stage, 'resetTheme()', () => show('resetTheme()', dotLottie.resetTheme()));

  if (stage.preview) {
    // Cards have no controls: step through the six themes.
    let n = 0;
    dotLottie.addEventListener('load', () =>
      stage.repeat(async () => {
        const id = IDS[n++ % IDS.length]!;
        dotLottie.setTheme(id);
        show(`setTheme('${id}')`);
        await stage.wait(1500);
      }, 0),
    );
  }
  return stage.dispose;
};

export default mount;
