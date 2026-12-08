// Zoom and Scroll: zoom(minPxPerSec) widens the waveform, setScroll and setScrollTime move the window
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'zoom() throws before the clip is decoded, so the controls act only after decode.' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('sweep'),
      height: stage.px(110),
      waveColor: '#9db4c0',
      progressColor: '#e07a5f',
      barWidth: 2,
      barGap: 1,
      autoScroll: false, // leave the view where the sliders put it
    }),
  );
  ws.on('decode', () => ws.zoom(stage.preview ? 80 : 100));

  ws.on('scroll', (from, to) => {
    stage.info(`scroll event: ${from.toFixed(2)} s to ${to.toFixed(2)} s\ngetScroll() ${ws.getScroll().toFixed(0)} px of a ${ws.getWidth()} px window`);
  });
  ws.on('zoom', (px) => stage.say(`zoom(${px}) px per second`));

  stage.slider('Zoom (px/s)', { min: 20, max: 300, step: 1, value: 100, onInput: (v) => ws.zoom(v) });
  stage.slider('setScrollTime (s)', { min: 0, max: 6, step: 0.1, value: 0, onInput: (v) => ws.setScrollTime(v) });
  stage.button('setScroll(0)', { onClick: () => ws.setScroll(0) });
  stage.button('setScroll(300)', { onClick: () => ws.setScroll(300) });

  // A card pans back and forth over the zoomed waveform.
  if (stage.preview) {
    stage.frame((now) => {
      if (ws.getDuration()) ws.setScrollTime(3 + 3 * Math.sin(now / 1200));
    });
  }
  stage.drift(ws, { speed: 1.5 });
  stage.say('zoom(80), setScrollTime(t)');
  return stage.dispose;
};

export default mount;
