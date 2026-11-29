// Restyle a running animation through its slots: colour, gradient, scalar, vector and text
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, color, readout, select, slider } from '../../shared/controls.ts';
import { registerFonts } from '../../shared/fonts.ts';
import { rgb } from '../../shared/lottie.ts';
import { createStage } from '../../shared/stage.ts';
import { badge } from './badge.ts';

const KITS = [
  { name: 'sunrise', accent: '#ffd166', from: '#1b2a4a', to: '#3a1c5c', label: 'LOADING' },
  { name: 'mint', accent: '#2ec4b6', from: '#0b3d2e', to: '#14213d', label: 'SYNCING' },
  { name: 'coral', accent: '#ff6b6b', from: '#3d0c11', to: '#1d1d3b', label: 'UPLOAD' },
  { name: 'ice', accent: '#a0c4ff', from: '#0d1b2a', to: '#415a77', label: 'READY' },
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400, hint: 'Every control writes one slot of the running animation; nothing is reloaded.' });
  await registerFonts(); // the label's font, Kalam, must be registered before the first frame

  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: badge(), autoplay: true, loop: true }));
  const label = caption(stage);
  const info = readout(stage);
  dotLottie.addEventListener('load', () => {
    if (info) info.textContent = dotLottie.getSlotIds().map((id) => `${id}: ${dotLottie.getSlotType(id)}`).join('   ');
  });

  const apply = (kit: (typeof KITS)[number]): void => {
    // A colour slot can take keyframes: the accent sweeps from white to the kit colour.
    dotLottie.setColorSlot('accent', [{ t: 0, s: [1, 1, 1, 1] }, { t: 40, s: [...rgb(kit.accent), 1] }]);
    // Gradient: flat [offset, r, g, b, …] plus the number of colour stops.
    dotLottie.setGradientSlot('card', [0, ...rgb(kit.from), 1, ...rgb(kit.to)], 2);
    // Text: a partial document; unset fields keep the animation's own.
    dotLottie.setTextSlot('label', { t: kit.label });
    label.textContent = `kit ${kit.name}`;
  };

  select(stage, 'kit', KITS.map((k) => k.name), (name) => apply(KITS.find((k) => k.name === name)!));
  color(stage, 'accent', '#ffd166', (hex) => dotLottie.setColorSlot('accent', [...rgb(hex), 1]));
  slider(stage, 'stroke', 2, 40, 1, 14, (v) => dotLottie.setScalarSlot('weight', v));
  slider(stage, 'ring scale', 40, 160, 1, 100, (v) => dotLottie.setVectorSlot('orbit', [v, v]), (v) => `${v}%`);

  // Cards: a new kit every couple of seconds, plus a breathing stroke width.
  if (stage.preview) {
    let n = 0;
    dotLottie.addEventListener('load', () => apply(KITS[0]!));
    stage.every(2200, () => apply(KITS[++n % KITS.length]!));
    stage.every(120, () => dotLottie.setScalarSlot('weight', 10 + 8 * Math.sin(performance.now() / 400)));
  }
  return stage.dispose;
};

export default mount;
