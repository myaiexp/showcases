// setTheme driven by prefers-color-scheme; the full view also has a manual override
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { caption, readout, select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, background: '#cfd3dc', hint: 'Change your system or browser colour scheme and the badge follows. The select overrides it.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await dotLottieFile('multi-themes'), autoplay: true, loop: true }));
  const label = caption(stage, 'prefers-color-scheme');
  const out = readout(stage);

  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = (dark: boolean, why: string): void => {
    dotLottie.setTheme(dark ? 'dark' : 'light');
    label.textContent = `${why}: ${dark ? 'dark' : 'light'}`;
    if (out) out.textContent = `matchMedia(...).matches = ${query.matches} → setTheme('${dark ? 'dark' : 'light'}')`;
  };
  let manual: 'system' | 'dark' | 'light' = 'system';
  const onChange = (e: MediaQueryListEvent): void => {
    if (manual === 'system') apply(e.matches, 'system');
  };
  query.addEventListener('change', onChange);
  stage.onDispose(() => query.removeEventListener('change', onChange));
  select(stage, 'follow', ['system', 'dark', 'light'], (v) => {
    manual = v;
    apply(v === 'system' ? query.matches : v === 'dark', v);
  });

  dotLottie.addEventListener('load', () => {
    if (!stage.preview) return apply(query.matches, 'system');
    // A card cannot see anyone's settings: flip between the two themes as if the scheme changed.
    let dark = true;
    stage.repeat(async () => {
      apply(dark, 'scheme changed');
      dark = !dark;
      await stage.wait(1800);
    }, 0);
  });
  return stage.dispose;
};

export default mount;
