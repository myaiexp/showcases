// Drag to Create Regions: enableDragSelection turns a drag over the waveform into a new region
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createGhost } from '../../shared/ghost.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag across the waveform to draw a region. Click a region to play it.' });
  const regions = RegionsPlugin.create();
  let n = 0;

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

  // Options for every region the drag makes; the returned function turns the feature off again.
  const options = { color: 'rgba(66, 165, 245, 0.3)' };
  let disable = regions.enableDragSelection(options);
  stage.onDispose(() => disable());
  regions.on('region-created', (region) => {
    region.setContent(`Region ${++n}`);
    stage.info(`region-created: ${region.start.toFixed(2)}s to ${region.end.toFixed(2)}s`);
  });
  regions.on('region-clicked', (region, e) => {
    e.stopPropagation();
    region.play(true);
  });
  stage.say('Drag over the waveform.');

  stage.toggle('Drag selection on', {
    checked: true,
    onChange: (on) => {
      disable();
      if (on) disable = regions.enableDragSelection(options);
      stage.say(on ? 'Drag over the waveform.' : 'Drag selection is off: dragging only seeks.');
    },
  });

  if (stage.preview) {
    const ghost = createGhost(stage, ws.getWrapper());
    stage.play(async () => {
      await stage.wait(900);
      for (;;) {
        const w = ws.getWrapper().clientWidth;
        const h = ws.getWrapper().clientHeight;
        for (const [a, b] of [[0.12, 0.38], [0.5, 0.82], [0.3, 0.6]] as const) {
          await ghost.drag([[w * a, h * 0.5], [w * b, h * 0.5]], 900);
          await stage.wait(1100);
        }
        regions.clearRegions();
        n = 0;
        ghost.leave();
        await stage.wait(900);
      }
    });
  }
  stage.drift(ws, { speed: 0.8 });
  return stage.dispose;
};

export default mount;
