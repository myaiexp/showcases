// Envelope Events: points-change when the curve is edited, volume-change as the level moves along it
import WaveSurfer from 'wavesurfer.js';
import EnvelopePlugin from 'wavesurfer.js/dist/plugins/envelope.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Edit the curve (drag, double-click, drag a point out) and play: both events are logged.' });
  const envelope = EnvelopePlugin.create({
    points: [
      { time: 1, volume: 0.9 },
      { time: 3.5, volume: 0.3 },
      { time: 6, volume: 0.8 },
    ],
    lineColor: '#7ee0a8',
    lineWidth: '3',
    dragPointFill: '#eafff3',
    dragPointStroke: '#7ee0a8',
  });
  const lines: string[] = [];
  const log = (text: string): void => {
    lines.push(text);
    if (lines.length > 9) lines.shift();
    stage.info(lines.join('\n'));
    stage.say(text);
  };

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(150),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [envelope],
    }),
  );

  // points-change is throttled by the plugin (about 200 ms), so a drag logs once it settles.
  envelope.on('points-change', (points) => log(`points-change: ${points.map((p) => `${p.time.toFixed(1)}s@${Math.round(p.volume * 100)}%`).join('  ')}`));
  envelope.on('volume-change', (v) => log(`volume-change: ${v}`));
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  // A card cannot drag a point, so nudge one with the API to make the events fire.
  if (stage.preview) {
    stage.every(2600, (i) => {
      const p = envelope.getPoints()[1];
      if (p) envelope.setPoints([{ time: 1, volume: 0.9 }, { time: 3.5, volume: i % 2 ? 0.3 : 0.7 }, { time: 6, volume: 0.8 }]);
    });
  }
  stage.drift(ws, { speed: 1.2 });
  return stage.dispose;
};

export default mount;
