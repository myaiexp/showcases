// setColorSlot on four colour slots with colour pickers
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, color, readout } from '../../shared/controls.ts';
import { rgb } from '../../shared/lottie.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';

const PICKS: [string, string][] = [['accent', '#ef476f'], ['ring', '#06d6a0'], ['blobFill', '#118ab2'], ['dot', '#ffd166']];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, width: 380, hint: 'Four slots, four pickers. Each one calls setColorSlot with [r, g, b, 1].' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: slotsLab(), autoplay: true, loop: true }));
  const label = caption(stage, "setColorSlot('accent', …)");
  const out = readout(stage);

  const set = (id: string, hex: string): void => {
    const ok = dotLottie.setColorSlot(id, [...rgb(hex), 1]);
    label.textContent = `setColorSlot('${id}', ${hex}) → ${ok}`;
    if (out) out.textContent = `getSlot('${id}') → ${JSON.stringify(dotLottie.getSlot(id))}`;
  };
  for (const [id, hex] of PICKS) color(stage, id, hex, (v) => set(id, v));

  if (stage.preview) {
    const palette = ['#ff9f1c', '#2ec4b6', '#e71d36', '#9b5de5', '#00bbf9'];
    let n = 0;
    dotLottie.addEventListener('load', () => stage.repeat(async () => {
      const id = PICKS[n % 4]![0];
      set(id, palette[n++ % palette.length]!);
      await stage.wait(900);
    }, 0));
  }
  return stage.dispose;
};

export default mount;
