// Region Length Limits: minLength and maxLength stop a region being resized past a range
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin, { type Region } from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** Presses on `from` and drags it `dx` px with synthetic pointer events (cards have no pointer). */
async function dragBy(stage: ReturnType<typeof createStage>, from: Element, dx: number): Promise<void> {
  const r = from.getBoundingClientRect();
  const x0 = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const fire = (type: string, x: number, buttons: number): void => {
    from.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, clientX: x, clientY: y, pointerId: 92, pointerType: 'mouse', isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons }));
  };
  fire('pointerdown', x0, 1);
  for (let k = 1; k <= 50; k++) {
    fire('pointermove', x0 + (dx * k) / 50, 1);
    await stage.wait(16);
  }
  fire('pointerup', x0 + dx, 0);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Stretch or squeeze the region: its length stays between the two limits.' });
  const regions = RegionsPlugin.create();
  let region: Region | null = null;
  let min = 1;
  let max = 3;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(130),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [regions],
    }),
  );

  // minLength and maxLength are plain properties on the region, so sliders can change them later.
  ws.on('decode', () => {
    region = regions.addRegion({ start: 2.5, end: 4.5, content: 'between 1s and 3s', color: 'rgba(255, 167, 38, 0.3)', drag: false, minLength: min, maxLength: max });
  });
  const report = (r: Region): void => stage.info(`length ${(r.end - r.start).toFixed(2)}s  (minLength ${r.minLength}s, maxLength ${r.maxLength}s)`);
  regions.on('region-updated', report);
  regions.on('region-update', report);

  const apply = (): void => {
    if (!region) return;
    region.minLength = min;
    region.maxLength = max;
    region.setContent(`between ${min}s and ${max}s`);
  };
  stage.slider('minLength (s)', { min: 0, max: 4, step: 0.25, value: min, onInput: (v) => ((min = v), apply()) });
  stage.slider('maxLength (s)', { min: 1, max: 8, step: 0.25, value: max, onInput: (v) => ((max = v), apply()) });
  stage.say('minLength 1s, maxLength 3s: drag an edge as far as you like.');

  if (stage.preview) {
    stage.play(async () => {
      await stage.wait(1000);
      for (;;) {
        const right = region?.element?.querySelector('[part*="region-handle-right"]');
        if (right) await dragBy(stage, right, 70); // tries to go far past 3s
        await stage.wait(700);
        if (right) await dragBy(stage, right, -90); // and far under 1s
        await stage.wait(700);
      }
    });
  }
  stage.drift(ws, { speed: 0.8 });
  return stage.dispose;
};

export default mount;
