// The grid doubles and halves its spacing as the camera zooms
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const Z_MIN = 0.12;
const Z_MAX = 3;
const CENTER = { x: 320, y: 190 }; // the page point the camera orbits around

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The camera breathes by itself. Turn breathing off to scrub the zoom or use the wheel.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'lines',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  for (const rec of sampleBoard()) editor.store.put(rec, 'remote');
  editor.setTool('hand');

  // Zoom about a page point: setCamera takes the offsets that put CENTER mid-view.
  const zoomTo = (z: number) => {
    const { w, h } = editor.viewSize();
    editor.setCamera({ z, x: w / 2 / z - CENTER.x, y: h / 2 / z - CENTER.y });
  };
  // log-spaced, so zooming in and out feel the same
  const zOf = (u: number) => Math.exp(Math.log(Z_MIN) + (Math.log(Z_MAX) - Math.log(Z_MIN)) * u);
  const uOf = (z: number) => (Math.log(z) - Math.log(Z_MIN)) / (Math.log(Z_MAX) - Math.log(Z_MIN));

  let breathing = true;
  const scrub = stage.slider('zoom', {
    min: 0,
    max: 1,
    step: 0.001,
    value: 0.5,
    format: (u) => zOf(u).toFixed(2),
    onInput: (u) => zoomTo(zOf(u)),
  });
  stage.toggle('breathe', { checked: true, onChange: (on) => (breathing = on) });
  stage.onDispose(
    editor.on('camera', () => {
      const z = editor.camera.z;
      scrub?.set(Math.min(1, Math.max(0, uOf(z))));
      stage.info(`editor.camera.z = ${z.toFixed(3)}`);
      if (stage.preview) stage.say(`zoom ${z.toFixed(2)}`);
    }),
  );

  // A slow sine on the log-zoom: out to see the sparse grid, in until the fine cells fade in.
  stage.frame((t) => {
    if (!breathing) return;
    zoomTo(zOf(0.5 + 0.5 * Math.sin(t / 2600 - 1.2)));
  });

  return stage.dispose;
};

export default mount;
