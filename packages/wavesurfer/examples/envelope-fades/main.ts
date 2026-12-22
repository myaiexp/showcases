// Fade In and Fade Out: setPoints builds a four-point curve whose ramps are the fades
import WaveSurfer from 'wavesurfer.js';
import EnvelopePlugin from 'wavesurfer.js/dist/plugins/envelope.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The sliders place the two ramps. The line stays editable: drag any point yourself.' });
  const envelope = EnvelopePlugin.create({ lineColor: '#4cc9f0', lineWidth: '3', dragPointFill: '#e8f9ff', dragPointStroke: '#4cc9f0' });
  let fadeIn = 1.5;
  let fadeOut = 2;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(150),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      cursorColor: '#fff3c4',
      barWidth: 2,
      barGap: 1,
      plugins: [envelope],
    }),
  );

  // Silent at the start, full volume after the fade-in, full until the fade-out starts, silent at the end.
  const apply = (): void => {
    const end = ws.getDuration();
    if (!end) return;
    envelope.setPoints([
      { time: 0, volume: 0 },
      { time: fadeIn, volume: 1 },
      { time: Math.max(fadeIn + 0.1, end - fadeOut), volume: 1 },
      { time: end, volume: 0 },
    ]);
    stage.say(`fade in ${fadeIn.toFixed(1)}s, fade out ${fadeOut.toFixed(1)}s`);
  };
  ws.on('decode', apply);
  envelope.on('volume-change', (v) => stage.info(`volume ${v.toFixed(2)}`));

  stage.slider('Fade in (s)', { min: 0.2, max: 3.5, step: 0.1, value: fadeIn, onInput: (v) => ((fadeIn = v), apply()) });
  stage.slider('Fade out (s)', { min: 0.2, max: 3.5, step: 0.1, value: fadeOut, onInput: (v) => ((fadeOut = v), apply()) });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  if (stage.preview) {
    stage.every(2200, (i) => {
      fadeIn = i % 2 ? 0.6 : 2.6;
      fadeOut = i % 2 ? 3 : 1;
      apply();
    });
  }
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
