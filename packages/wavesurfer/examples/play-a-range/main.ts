// Play a Range: play(start, end) starts at one time and pauses itself at another
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Set the two ends, press Play range, and playback stops on its own at the end.' });
  const pane = stage.pane();
  let start = 2;
  let end = 5;

  const ws = stage.own(
    WaveSurfer.create({
      container: pane,
      url: stage.audio('beat'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
    }),
  );

  // A band over the waveform marking the chosen range (the pane is position: relative).
  const band = document.createElement('div');
  band.style.cssText = 'position:absolute;top:0;bottom:0;z-index:20;background:rgba(246,173,85,0.22);border:1px solid #f6ad55;pointer-events:none';
  pane.append(band);
  const showRange = (): void => {
    const d = ws.getDuration() || 8;
    band.style.left = `${(start / d) * 100}%`;
    band.style.width = `${((end - start) / d) * 100}%`;
    stage.info(`ws.play(${start.toFixed(1)}, ${end.toFixed(1)})`);
  };
  ws.on('decode', showRange);
  showRange();

  const startBox = stage.slider('Start (s)', { min: 0, max: 7.5, step: 0.1, value: start, onInput: (v) => ((start = Math.min(v, end - 0.2)), showRange()) });
  const endBox = stage.slider('End (s)', { min: 0.5, max: 8, step: 0.1, value: end, onInput: (v) => ((end = Math.max(v, start + 0.2)), showRange()) });
  stage.button('Play range', { onClick: () => void ws.play(start, end) });
  stage.button('Pause', { onClick: () => ws.pause() });
  ws.on('pause', () => {
    startBox?.set(start);
    endBox?.set(end);
  });

  stage.drift(ws, { from: start, to: end });
  stage.say('play(2, 5) plays only that stretch');
  return stage.dispose;
};

export default mount;
