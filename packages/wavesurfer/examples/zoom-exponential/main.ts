// Exponential Zoom: exponentialZooming and iterations make every wheel step the same ratio, so deep zoom stays controllable
import WaveSurfer from 'wavesurfer.js';
import ZoomPlugin, { type ZoomPluginOptions } from 'wavesurfer.js/dist/plugins/zoom.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Wheel over the waveform. Exponential: every step multiplies the zoom; linear: every step adds the same pixels.' });
  let exponentialZooming = true;
  let iterations = 12;

  const make = (): ZoomPluginOptions => ({ exponentialZooming, iterations, maxZoom: 600, deltaThreshold: 5 });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(150),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      cursorColor: '#fff3c4',
      barWidth: 2,
      barGap: 1,
      plugins: [],
    }),
  );

  let zoom = ws.registerPlugin(ZoomPlugin.create(make()));
  const rebuild = (): void => {
    zoom.destroy();
    ws.zoom(ws.getWidth() / ws.getDuration());
    zoom = ws.registerPlugin(ZoomPlugin.create(make()));
    stage.say(exponentialZooming ? `exponentialZooming, ${iterations} steps to maxZoom` : 'linear zooming');
  };
  ws.on('zoom', (px) => stage.info(`minPxPerSec ${px.toFixed(1)}`));
  stage.toggle('exponentialZooming', { checked: true, onChange: (on) => ((exponentialZooming = on), rebuild()) });
  stage.slider('iterations', { min: 3, max: 40, step: 1, value: iterations, onInput: (v) => ((iterations = v), rebuild()) });
  stage.say(`exponentialZooming, ${iterations} steps to maxZoom`);

  if (stage.preview) {
    let decoded = false; // a wheel event before the audio is decoded makes the plugin throw
    ws.on('decode', () => (decoded = true));
    stage.every(70, (i) => {
      if (!decoded) return;
      const r = ws.getWrapper().getBoundingClientRect();
      const inward = i % 90 < 45;
      ws.getWrapper().dispatchEvent(new WheelEvent('wheel', { deltaY: inward ? -50 : 50, clientX: r.left + r.width * 0.6, bubbles: true, composed: true, cancelable: true }));
    });
  }
  stage.drift(ws, { speed: 1.5, from: 16, to: 30 });
  return stage.dispose;
};

export default mount;
