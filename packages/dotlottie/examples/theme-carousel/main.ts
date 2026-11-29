// One animation, six themes from its .lottie file: static and keyframed colour overrides
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import { dotLottieFile } from '../../shared/assets.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, canvases: 3, hint: 'Three players on one file. Each theme overrides the slotted colours bg_color and check_color; the animated_* themes change them with keyframes as the animation plays.' });
  const data = await dotLottieFile('multi-themes');

  // Three players, each starting on a different theme from the constructor's themeId.
  const starts = ['light', 'dark', 'animated_sky'];
  const players = stage.canvases.map((canvas, i) =>
    stage.own(new DotLottie({ canvas, data, autoplay: true, loop: true, themeId: starts[i]!, layout: { fit: 'contain', align: [0.5, 0.5] } })),
  );
  const label = caption(stage);
  const show = (): void => {
    label.textContent = players.map((p) => p.activeThemeId || 'default').join(' · ');
  };

  // The theme ids come from the manifest.
  let themes: string[] = [];
  players[0]!.addEventListener('load', () => {
    themes = (players[0]!.manifest?.themes ?? []).map((t) => t.id);
    show();
    for (const id of themes) {
      button(stage, id, () => {
        for (const p of players) p.setTheme(id);
        show();
      });
    }
    button(stage, 'reset', () => {
      for (const p of players) p.resetTheme();
      show();
    });
  });

  // Rotate: every few seconds each player moves on to the next theme in the manifest.
  let step = 0;
  stage.every(stage.preview ? 2400 : 4000, () => {
    if (!themes.length) return;
    step++;
    players.forEach((p, i) => p.setTheme(themes[(i * 2 + step) % themes.length]!));
    show();
  });
  return stage.dispose;
};

export default mount;
