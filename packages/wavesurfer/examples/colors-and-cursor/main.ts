// Colors and Cursor: waveColor, progressColor, cursorColor and cursorWidth, with an array turning into a gradient
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A colour array makes a top-to-bottom gradient; a single string stays flat.' });
  let wave = '#5c7aea';
  let progress = '#f6ad55';
  let gradient = false;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(110),
      waveColor: wave,
      progressColor: progress,
      cursorColor: '#ffffff',
      cursorWidth: 2,
      barWidth: 3,
      barGap: 1,
    }),
  );
  const apply = (): void => {
    const waveColor = gradient ? [wave, '#c4b5fd', '#f9a8d4'] : wave;
    const progressColor = gradient ? [progress, '#fde68a', '#ffffff'] : progress;
    ws.setOptions({ waveColor, progressColor });
    stage.info(`waveColor: ${JSON.stringify(waveColor)}\nprogressColor: ${JSON.stringify(progressColor)}`);
  };

  stage.color('waveColor', { value: wave, onInput: (c) => ((wave = c), apply()) });
  stage.color('progressColor', { value: progress, onInput: (c) => ((progress = c), apply()) });
  stage.color('cursorColor', { value: '#ffffff', onInput: (c) => ws.setOptions({ cursorColor: c }) });
  stage.slider('cursorWidth', { min: 1, max: 8, step: 1, value: 2, onInput: (w) => ws.setOptions({ cursorWidth: w }) });
  stage.toggle('Gradient', { checked: false, onChange: (g) => ((gradient = g), apply()) });

  stage.drift(ws, { speed: 4 });
  // A card sweeps the hue so the colours are seen changing.
  stage.every(300, (i) => {
    if (!stage.preview) return;
    gradient = i % 20 > 9;
    wave = `hsl(${(i * 12) % 360} 65% 62%)`;
    progress = `hsl(${(i * 12 + 150) % 360} 80% 65%)`;
    apply();
    stage.say(gradient ? 'waveColor: [a, b, c] is a gradient' : 'waveColor: one colour');
  });
  return stage.dispose;
};

export default mount;
