// Seek With setTime: setTime(seconds) and seekTo(ratio) both move the cursor and emit timeupdate
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#2ea88a',
      barWidth: 3,
      barGap: 2,
      barRadius: 2,
    }),
  );

  const timeBox = stage.slider('setTime (s)', { min: 0, max: 8, step: 0.05, value: 0, onInput: (v) => ws.setTime(v) });
  const ratioBox = stage.slider('seekTo (0..1)', { min: 0, max: 1, step: 0.01, value: 0, onInput: (v) => ws.seekTo(v) });
  ws.on('decode', (d) => {
    if (timeBox) timeBox.input.max = String(d);
  });
  // Both calls end in a timeupdate, so the sliders can follow whichever one moved the cursor.
  ws.on('timeupdate', (t) => {
    timeBox?.set(t);
    ratioBox?.set(t / (ws.getDuration() || 1));
    stage.info(`timeupdate ${t.toFixed(2)} s  (${((t / (ws.getDuration() || 1)) * 100).toFixed(0)} %)`);
  });
  stage.button('seekTo(0.5)', { onClick: () => ws.seekTo(0.5) });
  stage.button('setTime(0)', { onClick: () => ws.setTime(0) });

  stage.drift(ws, { speed: 1.5 });
  stage.say('setTime(t) and seekTo(ratio)');
  return stage.dispose;
};

export default mount;
