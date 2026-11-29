// setColorSlot with Keyframe<Color>[]: eased, held and stepped colour animation
import { DotLottie, type Color, type Keyframe } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, checkbox, codeBlock, select } from '../../shared/controls.ts';
import { rgb } from '../../shared/lottie.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';

const PALETTES: Record<string, string[]> = {
  traffic: ['#06d6a0', '#ffd166', '#ef476f'],
  ocean: ['#caf0f8', '#0096c7', '#023e8a'],
  fire: ['#ffd60a', '#ff6d00', '#9d0208'],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, width: 380, hint: 'The scene loops over 180 frames; the colours land on frames 0, 60, 120 and 180.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: slotsLab({ spin: false }), autoplay: true, loop: true }));
  const label = caption(stage, 'keyframed accent');
  const code = codeBlock(stage, '');

  const apply = (hexes: string[], hold: boolean): void => {
    const cols = [...hexes, hexes[0]!];
    const frames: Keyframe<Color>[] = cols.map((hex, i) => ({
      t: i * 60,
      s: [...rgb(hex), 1],
      // `h: 1` jumps to the next key; the bezier handles ease instead.
      ...(i === cols.length - 1 ? {} : hold ? { h: 1 as const } : { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } }),
    }));
    dotLottie.setColorSlot('accent', frames);
    label.textContent = `${frames.length} keyframes, ${hold ? 'hold' : 'eased'}`;
    if (code) code.textContent = `setColorSlot('accent', ${JSON.stringify(frames)})`;
  };
  let names = 'traffic';
  let hold = false;
  select(stage, 'palette', Object.keys(PALETTES), (v) => { names = v; apply(PALETTES[names]!, hold); });
  checkbox(stage, 'hold keys', hold, (v) => { hold = v; apply(PALETTES[names]!, hold); });

  dotLottie.addEventListener('load', () => {
    apply(PALETTES.traffic!, false);
    if (!stage.preview) return;
    const keys = Object.keys(PALETTES);
    let n = 0;
    stage.repeat(async () => {
      apply(PALETTES[keys[n % 3]!]!, n++ % 2 === 1);
      await stage.wait(3600);
    }, 0);
  });
  return stage.dispose;
};

export default mount;
