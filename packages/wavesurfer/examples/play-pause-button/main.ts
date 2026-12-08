// Play Pause Button: one button on playPause(), labelled from the play, pause and finish events
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The label follows the events, so it stays right when playback ends by itself.' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(100),
      waveColor: '#9db4c0',
      progressColor: '#5c7aea',
      barWidth: 3,
      barGap: 2,
      barRadius: 2,
    }),
  );

  const btn = stage.button('Loading…', { onClick: () => void ws.playPause() });
  const label = (text: string): void => {
    if (btn) btn.textContent = text;
  };
  ws.on('ready', () => label('Play'));
  ws.on('play', () => label('Pause'));
  ws.on('pause', () => label('Play'));
  ws.on('finish', () => stage.say('Finished: press Play to go again'));

  stage.drift(ws);
  stage.say('playPause() toggles; play and pause events label');
  return stage.dispose;
};

export default mount;
