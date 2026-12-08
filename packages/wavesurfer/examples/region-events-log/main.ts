// Region Events Log: every event the Regions plugin emits, written to a running log
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin, { type Region } from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createGhost } from '../../shared/ghost.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click, double-click, drag and resize the regions, or press play, and watch the log.' });
  const regions = RegionsPlugin.create();
  const lines: string[] = [];
  const log = (text: string): void => {
    lines.push(text);
    if (lines.length > 10) lines.shift();
    stage.info(lines.join('\n'));
    stage.say(text);
  };
  const name = (r: Region): string => r.content?.textContent ?? r.id;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(120),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [regions],
    }),
  );

  const made: Region[] = [];
  ws.on('decode', () => {
    made.push(regions.addRegion({ start: 1, end: 3, content: 'one', color: 'rgba(66, 165, 245, 0.3)' }));
    made.push(regions.addRegion({ start: 4, end: 6.5, content: 'two', color: 'rgba(255, 167, 38, 0.3)' }));
  });

  regions.on('region-created', (r) => log(`region-created  ${name(r)}`));
  regions.on('region-updated', (r, side) => log(`region-updated  ${name(r)} ${side ?? 'moved'} ${r.start.toFixed(2)}-${r.end.toFixed(2)}s`));
  regions.on('region-clicked', (r, e) => {
    e.stopPropagation();
    log(`region-clicked  ${name(r)}`);
  });
  regions.on('region-double-clicked', (r) => log(`region-double-clicked  ${name(r)}`));
  regions.on('region-in', (r) => log(`region-in  ${name(r)}`));
  regions.on('region-out', (r) => log(`region-out  ${name(r)}`));
  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.button('Add a region', { onClick: () => regions.addRegion({ start: ws.getCurrentTime(), end: ws.getCurrentTime() + 1, content: `r${made.length + 1}`, color: 'rgba(120, 220, 160, 0.3)' }) });

  if (stage.preview) {
    // The ghost taps a region's own element, which needs its box: wait for the first draw.
    stage.play(async () => {
      await stage.wait(1500);
      const ghosts = made.flatMap((r) => (r.element ? [{ el: r.element, ghost: createGhost(stage, r.element) }] : []));
      for (;;) {
        for (const [i, { el, ghost }] of ghosts.entries()) {
          await ghost.tap(el.clientWidth / 2, 20);
          if (i === 0) {
            await stage.wait(700);
            await ghost.doubleTap(el.clientWidth / 2, 30);
          }
          ghost.leave();
          await stage.wait(1600);
        }
      }
    });
  }
  stage.drift(ws, { speed: 1.2 });
  return stage.dispose;
};

export default mount;
