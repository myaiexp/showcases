// Envelope Points: a draggable volume curve over the waveform that the player follows while it plays
import WaveSurfer from 'wavesurfer.js';
import EnvelopePlugin from 'wavesurfer.js/dist/plugins/envelope.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag a point to change the volume there. Double-click the line to add a point; drag a point off the waveform to remove it.' });
  const envelope = EnvelopePlugin.create({
    points: [
      { time: 0.5, volume: 0.2 },
      { time: 2, volume: 1 },
      { time: 4, volume: 0.35 },
      { time: 6, volume: 0.9 },
      { time: 7.6, volume: 0.1 },
    ],
    lineColor: '#ff7a59',
    lineWidth: '3',
    dragPointSize: stage.preview ? 8 : 12,
    dragPointFill: '#fff3c4',
    dragPointStroke: '#ff7a59',
  });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(150),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      cursorColor: '#fff3c4',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [envelope],
    }),
  );

  // Between points the volume is interpolated; volume-change reports each new level while playing.
  envelope.on('volume-change', (v) => {
    stage.say(`volume ${Math.round(v * 100)}%`);
    stage.info(`ws.getVolume() = ${ws.getVolume().toFixed(2)}`);
  });
  stage.say('The orange curve is the volume.');
  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
