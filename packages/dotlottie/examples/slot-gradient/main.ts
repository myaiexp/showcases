// setGradientSlot with 2 to 4 colour stops and optional opacity stops
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, checkbox, codeBlock, select } from '../../shared/controls.ts';
import { rgb } from '../../shared/lottie.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';

const STOPS = ['#ff3d00', '#ffd166', '#06d6a0', '#3d5afe'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, width: 380, hint: 'Flat layout: [offset, r, g, b] per colour stop, then [offset, alpha] per opacity stop.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: slotsLab(), autoplay: true, loop: true }));
  const label = caption(stage, 'sky');
  const code = codeBlock(stage, '');

  const apply = (count: number, fade: boolean): void => {
    const colours = STOPS.slice(0, count).flatMap((hex, i) => [i / (count - 1), ...rgb(hex)]);
    // Opacity stops follow the colours: transparent at the top, opaque at the bottom.
    const opacity = fade ? [0, 0.15, 1, 1] : [];
    const flat = [...colours, ...opacity];
    const ok = dotLottie.setGradientSlot('sky', flat, count);
    label.textContent = `colorStopCount ${count}${fade ? ' + 2 opacity stops' : ''}`;
    if (code) code.textContent = `setGradientSlot('sky', [\n  ${flat.map((n) => +n.toFixed(2)).join(', ')}\n], ${count}) → ${ok}`;
  };
  let count = 2;
  let fade = false;
  select(stage, 'colour stops', ['2', '3', '4'], (v) => { count = Number(v); apply(count, fade); });
  checkbox(stage, 'opacity stops', false, (v) => { fade = v; apply(count, fade); });

  dotLottie.addEventListener('load', () => {
    apply(count, fade);
    if (!stage.preview) return;
    let n = 0;
    stage.repeat(async () => {
      apply(2 + (n % 3), n % 2 === 1);
      n++;
      await stage.wait(1400);
    }, 0);
  });
  return stage.dispose;
};

export default mount;
