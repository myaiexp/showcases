// Wheel Zoom: ZoomPlugin zooms the waveform around the pointer as you scroll the wheel
import WaveSurfer from 'wavesurfer.js';
import ZoomPlugin from 'wavesurfer.js/dist/plugins/zoom.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Scroll the mouse wheel (or pinch) over the waveform. The zoom event reports each new px/s.' });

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
      plugins: [ZoomPlugin.create({ scale: 0.25, maxZoom: 300 })],
    }),
  );

  ws.on('zoom', (px) => {
    stage.say(`zoom: ${Math.round(px)} px/s`);
    stage.info(`minPxPerSec ${px.toFixed(1)}  (the whole ${ws.getDuration().toFixed(0)}s fits at ${(ws.getWidth() / ws.getDuration()).toFixed(1)})`);
  });
  stage.button('Zoom in', { onClick: () => ws.zoom((ws.options.minPxPerSec || 6) * 1.5) });
  stage.button('Fit to width', { onClick: () => ws.zoom(ws.getWidth() / ws.getDuration()) });

  // Cards cannot scroll a wheel: send the plugin wheel events, in for a while and back out.
  if (stage.preview) {
    let decoded = false; // a wheel event before the audio is decoded makes the plugin throw
    ws.on('decode', () => (decoded = true));
    stage.every(60, (i) => {
      if (!decoded) return;
      const r = ws.getWrapper().getBoundingClientRect();
      const inward = i % 120 < 60;
      ws.getWrapper().dispatchEvent(new WheelEvent('wheel', { deltaY: inward ? -60 : 60, clientX: r.left + r.width * 0.35, bubbles: true, composed: true, cancelable: true }));
    });
  }
  stage.drift(ws, { speed: 1.5, from: 16, to: 30 });
  return stage.dispose;
};

export default mount;
