// Web Audio Backend: backend 'WebAudio' plays through an AudioContext, with no media element to reach
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The same API, but getMediaElement() is null: there is no <audio> element.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('sweep'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#b46cff',
      barWidth: 3,
      barGap: 1,
      backend: 'WebAudio',
    }),
  );
  ws.on('ready', () => {
    stage.info(`backend: 'WebAudio'\ngetMediaElement(): ${ws.getMediaElement()}\ngetDuration(): ${ws.getDuration().toFixed(2)} s`);
    stage.say("backend: 'WebAudio'");
  });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.slider('Volume', { min: 0, max: 1, step: 0.05, value: 1, onInput: (v) => ws.setVolume(v) });
  stage.slider('Rate', { min: 0.5, max: 2, step: 0.05, value: 1, onInput: (v) => ws.setPlaybackRate(v) });

  stage.drift(ws, { speed: 2 });
  return stage.dispose;
};

export default mount;
