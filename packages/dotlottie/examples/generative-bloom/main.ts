// A flower written in code as Lottie JSON, re-seeded and recoloured while it plays
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, color, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import { rgb } from '../../shared/lottie.ts';
import { bloom } from './bloom.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440, hint: 'Each seed writes a new Lottie JSON (petal count, palette, shape) and load() swaps it in. The pickers recolour live through slots.' });
  let seed = 7;
  let flower = bloom(seed);

  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: flower.json, autoplay: true, loop: true }));
  const label = caption(stage);
  const info = readout(stage);
  const show = (): void => {
    label.textContent = `seed ${seed} · ${flower.petals} petals`;
    if (info) info.textContent = `slots: ${dotLottie.getSlotIds().join(', ')}`;
  };
  dotLottie.addEventListener('load', show);

  const reseed = (): void => {
    seed = (seed * 7919 + 13) % 10007;
    flower = bloom(seed);
    // load() replaces the animation and its config: pass playback options again.
    dotLottie.load({ data: flower.json, autoplay: true, loop: true });
  };
  button(stage, 'New seed', reseed);
  // Slot ids come from the JSON: `"sid": "core"` on the core's fill, and so on.
  color(stage, 'core', '#2b1055', (hex) => dotLottie.setColorSlot('core', [...rgb(hex), 1]));
  color(stage, 'ring', '#ffc371', (hex) => dotLottie.setColorSlot('ring', [...rgb(hex), 1]));
  color(stage, 'outline', '#ff5f6d', (hex) => dotLottie.setColorSlot('petal-a', [...rgb(hex), 1]));

  if (stage.preview) stage.every(3200, reseed);
  return stage.dispose;
};

export default mount;
