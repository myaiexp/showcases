// Three players, one multi-theme .lottie, each started with its own themeId
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { caption, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const THEMES = ['dark', 'sky', 'light'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, {
    canvases: 3, height: 220, background: '#cfd3dc',
    hint: 'The file carries six themes (t/*.json); the constructor picks one by id.',
  });
  const out = readout(stage);
  caption(stage, THEMES.map((t) => `themeId: ${t}`).join('  '));

  for (const [i, themeId] of THEMES.entries()) {
    // Each player gets its own copy of the bytes; the theme is applied as the animation loads.
    const dotLottie = stage.own(
      new DotLottie({ canvas: stage.canvases[i]!, data: await dotLottieFile('multi-themes'), themeId, autoplay: true, loop: true }),
    );
    dotLottie.addEventListener('load', () => {
      if (out) out.textContent += `${themeId} → activeThemeId ${dotLottie.activeThemeId}   `;
    });
  }
  return stage.dispose;
};

export default mount;
