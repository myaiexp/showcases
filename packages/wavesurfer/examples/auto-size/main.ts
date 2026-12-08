// Auto Height and Width: height 'auto' fills the container's height, and width takes any CSS length
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The box has a fixed height; the waveform is told to fill it. Resize the box with the sliders.' });
  const box = stage.pane({ height: 120 });
  box.style.background = 'rgba(100,120,170,0.18)';
  const ws = stage.own(
    WaveSurfer.create({
      container: box,
      url: stage.audio('melody'),
      height: 'auto',
      width: '100%',
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
    }),
  );
  const fit = (h: number, w: number): void => {
    box.style.height = `${stage.px(h)}px`;
    ws.setOptions({ height: 'auto', width: `${w}%` }); // setOptions re-renders against the new box
    stage.info(`box height ${h}px\nwidth: '${w}%', height: 'auto'`);
  };
  let h = 120;
  let w = 100;
  stage.slider('Box height (px)', { min: 40, max: 220, step: 10, value: h, onInput: (v) => fit((h = v), w) });
  stage.slider('Width (%)', { min: 30, max: 100, step: 5, value: w, onInput: (v) => fit(h, (w = v)) });

  stage.drift(ws, { speed: 1.5 });
  stage.every(250, (i) => {
    if (!stage.preview) return;
    fit(Math.round(70 + 50 * Math.sin(i / 6)), Math.round(75 + 25 * Math.cos(i / 8)));
    stage.say(`height: 'auto', width: '${Math.round(75 + 25 * Math.cos(i / 8))}%'`);
  });
  return stage.dispose;
};

export default mount;
