// Skip and Stop: playPause, skip by seconds, and stop, with the state each leaves behind
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'skip(n) moves relative to the current time; stop() pauses and returns to 0.' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(90),
      waveColor: '#9db4c0',
      progressColor: '#5c7aea',
      barWidth: 2,
      barGap: 1,
    }),
  );

  const report = (): void =>
    stage.info(`getCurrentTime()  ${ws.getCurrentTime().toFixed(2)} s\nisPlaying()       ${ws.isPlaying()}\ngetDuration()     ${ws.getDuration().toFixed(2)} s`);
  ws.on('timeupdate', report);
  ws.on('play', report);
  ws.on('pause', report);

  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.button('Back 5 s', { onClick: () => ws.skip(-5) });
  stage.button('Forward 5 s', { onClick: () => ws.skip(5) });
  stage.button('Stop', { onClick: () => ws.stop() });

  stage.drift(ws, { speed: 5 });
  stage.say('playPause(), skip(±5), stop()');
  return stage.dispose;
};

export default mount;
