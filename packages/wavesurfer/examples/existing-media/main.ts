// Existing Media Element: the media option adopts an <audio> element you made, and you keep control of it
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The waveform was handed this element, so changing the element itself moves the waveform.' });

  const audio = new Audio();
  audio.src = stage.audio('melody');
  audio.preload = 'auto';
  // wavesurfer.js does not tear down media it did not create.
  stage.onDispose(() => {
    audio.pause();
    audio.removeAttribute('src');
  });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      media: audio,
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
    }),
  );
  ws.on('ready', () => stage.info(`ws.getMediaElement() === audio: ${ws.getMediaElement() === audio}\naudio.duration ${audio.duration.toFixed(2)}`));

  stage.toggle('audio.loop', { checked: false, onChange: (v) => (audio.loop = v) });
  stage.button('audio.currentTime = 0', { onClick: () => (audio.currentTime = 0) });
  stage.button('audio.play()', { onClick: () => void audio.play() });
  stage.button('audio.pause()', { onClick: () => audio.pause() });

  stage.drift(ws, { speed: 1.5 });
  stage.say('media: your own <audio>');
  return stage.dispose;
};

export default mount;
