// Drag and Resize Flags: drag, resize, resizeStart and resizeEnd decide what each region lets you do
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin, { type Region, type RegionParams } from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const FLAGS: [string, Partial<RegionParams>, string][] = [
  ['locked', { drag: false, resize: false }, 'rgba(120, 144, 156, 0.35)'],
  ['move only', { drag: true, resize: false }, 'rgba(66, 165, 245, 0.3)'],
  ['resize only', { drag: false, resize: true }, 'rgba(255, 167, 38, 0.3)'],
  ['end handle only', { drag: false, resizeStart: false, resizeEnd: true }, 'rgba(171, 71, 188, 0.3)'],
];

/** Presses on `from` and drags it `dx` px with synthetic pointer events (cards have no pointer). */
async function dragBy(stage: ReturnType<typeof createStage>, from: Element, dx: number): Promise<void> {
  const r = from.getBoundingClientRect();
  const x0 = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const fire = (type: string, x: number, buttons: number): void => {
    from.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, clientX: x, clientY: y, pointerId: 91, pointerType: 'mouse', isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons }));
  };
  fire('pointerdown', x0, 1);
  for (let k = 1; k <= 40; k++) {
    fire('pointermove', x0 + (dx * k) / 40, 1);
    await stage.wait(16);
  }
  fire('pointerup', x0 + dx, 0);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Try each region: only the ones with the flag set will move or stretch.' });
  const regions = RegionsPlugin.create();
  const made: Region[] = [];

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(130),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 2,
      barGap: 1,
      plugins: [regions],
    }),
  );

  ws.on('decode', () => {
    FLAGS.forEach(([name, flags, color], i) => {
      made.push(regions.addRegion({ start: i * 2 + 0.2, end: i * 2 + 1.6, content: name, color, ...flags }));
    });
  });
  regions.on('region-updated', (region, side) => stage.say(`${region.content?.textContent}: ${side ? `${side} edge` : 'moved'} to ${region.start.toFixed(2)}s - ${region.end.toFixed(2)}s`));
  stage.say('Four regions, four combinations of flags.');

  if (stage.preview) {
    // Show what the flags allow: drag the "move only" region, then stretch the "resize only" one.
    stage.play(async () => {
      await stage.wait(1200);
      for (;;) {
        const move = made[1]?.element;
        const stretch = made[2]?.element?.querySelector('[part*="region-handle-right"]');
        if (move) await dragBy(stage, move, 22);
        await stage.wait(500);
        if (stretch) await dragBy(stage, stretch, 18);
        await stage.wait(700);
        if (move) await dragBy(stage, move, -22);
        await stage.wait(500);
        if (stretch) await dragBy(stage, stretch, -18);
        await stage.wait(700);
      }
    });
  }
  stage.drift(ws, { speed: 0.8 });
  return stage.dispose;
};

export default mount;
