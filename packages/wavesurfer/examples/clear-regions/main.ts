// Clear and Rebuild Regions: getRegions lists them, clearRegions removes every one at once
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Scatter some regions, then clear them all in one call.' });
  const regions = RegionsPlugin.create();
  let seed = 4;
  const rand = (): number => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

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

  const report = (): void => {
    const all = regions.getRegions();
    stage.say(all.length ? `getRegions(): ${all.length} regions` : 'clearRegions() left none');
    stage.info(all.map((r) => `${r.id.slice(0, 14)}  ${r.start.toFixed(2)}s - ${r.end.toFixed(2)}s`).join('\n'));
  };
  const scatter = (): void => {
    for (let i = 0; i < 6; i++) {
      const start = rand() * 7;
      regions.addRegion({ start, end: Math.min(8, start + 0.4 + rand() * 1.2), color: `hsla(${Math.round(rand() * 360)}, 70%, 55%, 0.35)` });
    }
    report();
  };
  const clear = (): void => {
    regions.clearRegions();
    report();
  };
  stage.button('Add six regions', { onClick: scatter });
  stage.button('clearRegions()', { onClick: clear });

  if (stage.preview) stage.every(1500, (i) => (i % 4 === 3 ? clear() : i % 4 === 0 ? scatter() : report()));
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
