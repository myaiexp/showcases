// A Gradient rule on the backdrop slot, with a stop count and colours picked live
import { DotLottie, type Theme, type ThemeGradientStop } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, codeBlock, color, readout, select } from '../../shared/controls.ts';
import { rgb } from '../../shared/lottie.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';

const PRESETS: Record<string, string[]> = {
  sunset: ['#ff3d00', '#ffd166', '#3d1f5c'],
  ocean: ['#023e8a', '#0096c7', '#caf0f8'],
  mint: ['#06d6a0', '#073b4c'],
  candy: ['#ff70a6', '#ffd670', '#70d6ff', '#e9ff70'],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400, width: 400, hint: 'The theme names the slot `sky`; the stops are spread evenly between 0 and 1.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: slotsLab(), autoplay: true, loop: true }));
  const label = caption(stage, 'sky');
  const code = codeBlock(stage, '');
  const note = readout(stage);

  const apply = (hexes: string[]): void => {
    // Colour is [r, g, b, a]: a three-number colour makes setThemeData return false.
    const stops: ThemeGradientStop[] = hexes.map((h, i) => ({ color: [...rgb(h), 1], offset: i / (hexes.length - 1) }));
    const theme: Theme = { rules: [{ id: 'sky', type: 'Gradient', value: stops }] };
    const ok = dotLottie.setThemeData(theme);
    label.textContent = `${hexes.length} stops`;
    if (note) note.textContent = `setThemeData → ${ok}`;
    if (code) code.textContent = JSON.stringify(theme, null, 1);
  };
  let current = PRESETS.sunset!;
  select(stage, 'preset', Object.keys(PRESETS), (k) => { current = PRESETS[k]!; apply(current); }, 'sunset');
  color(stage, 'first stop', '#ff3d00', (h) => { current = [h, ...current.slice(1)]; apply(current); });

  dotLottie.addEventListener('load', () => {
    apply(current);
    if (!stage.preview) return;
    const names = Object.keys(PRESETS);
    let n = 0;
    stage.repeat(async () => {
      apply(PRESETS[names[n++ % names.length]!]!);
      await stage.wait(1500);
    }, 0);
  });
  return stage.dispose;
};

export default mount;
