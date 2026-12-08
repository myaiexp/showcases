// Create With a URL: the smallest wavesurfer.js program, a container and a url
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the waveform to seek.' });

  // Create fetches the url, decodes it and draws the peaks. It loads on a microtask.
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
    }),
  );

  ws.on('ready', (duration) => stage.say(`Ready: ${duration.toFixed(1)} s of audio`));
  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.drift(ws);
  stage.say('WaveSurfer.create({ container, url })');
  return stage.dispose;
};

export default mount;
