// Zoom Step and Limits: scale, maxZoom and deltaThreshold decide how far and how fast one wheel step zooms
import WaveSurfer from 'wavesurfer.js';
import ZoomPlugin, { type ZoomPluginOptions } from 'wavesurfer.js/dist/plugins/zoom.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Wheel over the waveform. Larger scale means bigger steps; maxZoom caps px/s; a high deltaThreshold ignores small wheel moves.' });
  let scale = 0.2;
  let maxZoom = 150;
  let deltaThreshold = 5;

  const make = (): ZoomPluginOptions => ({ scale, maxZoom, deltaThreshold });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(150),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      cursorColor: '#fff3c4',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [],
    }),
  );

  let zoom = ws.registerPlugin(ZoomPlugin.create(make()));
  const rebuild = (): void => {
    zoom.destroy();
    zoom = ws.registerPlugin(ZoomPlugin.create(make()));
    stage.say(`scale ${scale}, maxZoom ${maxZoom}, deltaThreshold ${deltaThreshold}`);
  };
  ws.on('zoom', (px) => stage.info(`minPxPerSec ${px.toFixed(1)} of at most ${maxZoom}`));
  stage.slider('scale', { min: 0.05, max: 1, step: 0.05, value: scale, onInput: (v) => ((scale = v), rebuild()) });
  stage.slider('maxZoom (px/s)', { min: 40, max: 400, step: 10, value: maxZoom, onInput: (v) => ((maxZoom = v), rebuild()) });
  stage.slider('deltaThreshold', { min: 0, max: 80, step: 5, value: deltaThreshold, onInput: (v) => ((deltaThreshold = v), rebuild()) });
  stage.say(`scale ${scale}, maxZoom ${maxZoom}, deltaThreshold ${deltaThreshold}`);

  if (stage.preview) {
    let decoded = false; // a wheel event before the audio is decoded makes the plugin throw
    ws.on('decode', () => (decoded = true));
    stage.every(80, (i) => {
      if (!decoded) return;
      const r = ws.getWrapper().getBoundingClientRect();
      const inward = i % 100 < 50;
      ws.getWrapper().dispatchEvent(new WheelEvent('wheel', { deltaY: inward ? -60 : 60, clientX: r.left + r.width * 0.5, bubbles: true, composed: true, cancelable: true }));
    });
  }
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
