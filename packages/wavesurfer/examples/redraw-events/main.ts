// Redraw Events: redraw when a render starts, redrawcomplete when every channel chunk has drawn, resize on a width change
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Zoom, change the bars or resize the waveform and watch which events each one causes.' });
  const pane = stage.pane();
  const ws = stage.own(
    WaveSurfer.create({
      container: pane,
      url: stage.audio('song'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
    }),
  );

  const counts = { redraw: 0, redrawcomplete: 0, resize: 0, zoom: 0 };
  const show = (what: string): void => {
    const text = `redraw ${counts.redraw}  redrawcomplete ${counts.redrawcomplete}  resize ${counts.resize}  zoom ${counts.zoom}`;
    stage.info(`${text}\nlast: ${what}`);
    stage.say(`${text}`);
  };
  for (const name of ['redraw', 'redrawcomplete', 'resize'] as const) {
    ws.on(name, () => (counts[name]++, show(name)));
  }
  ws.on('zoom', (px) => (counts.zoom++, show(`zoom(${px})`)));

  let wide = 100;
  const resize = (pct: number): void => {
    wide = pct;
    pane.style.width = `${pct}%`; // the ResizeObserver on the container reports it as 'resize'
  };
  stage.slider('Zoom (px/s)', { min: 0, max: 150, step: 5, value: 0, onInput: (v) => ws.zoom(v) });
  stage.slider('Width (%)', { min: 40, max: 100, step: 5, value: wide, onInput: resize });
  stage.button('Change bars', { onClick: () => ws.setOptions({ barWidth: 1 + Math.floor(Math.random() * 6) }) });

  stage.drift(ws, { speed: 4 });
  stage.every(1400, (i) => {
    if (!stage.preview || !ws.getDuration()) return;
    if (i % 2) ws.zoom(i % 4 === 1 ? 40 : 0);
    else resize(i % 4 === 0 ? 100 : 70);
  });
  return stage.dispose;
};

export default mount;
