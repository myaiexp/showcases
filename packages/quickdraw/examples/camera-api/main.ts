// setCamera, pan, zoomAt and screenToPage with a live readout
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const WHOLE = { x: -10, y: -10, w: 660, h: 400 };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer over the board: screenToPage turns it into page coordinates. Wheel and pinch work too.' });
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
  const { store } = editor;
  for (const rec of sampleBoard()) store.put(rec, 'remote');
  const home = () => cameraFor(editor, WHOLE);
  editor.setCamera(home());
  editor.setTool('hand');

  // The latest pointer position over the board, in screen px relative to the board.
  let pointer: { x: number; y: number } | null = null;
  let step = '';
  const show = () => {
    const c = editor.camera;
    const f = (n: number, d = 1) => n.toFixed(d);
    const lines = [`editor.camera = { x: ${f(c.x)}, y: ${f(c.y)}, z: ${f(c.z, 3)} }`];
    if (pointer) {
      const p = editor.screenToPage(pointer.x, pointer.y);
      lines.push(`pointer (${f(pointer.x, 0)}, ${f(pointer.y, 0)}) px  ->  screenToPage = { x: ${f(p.x)}, y: ${f(p.y)} }`);
    } else lines.push('pointer is outside the board');
    stage.info(lines.join('\n'));
    if (stage.preview && step) stage.say(`${step}  z ${f(c.z, 2)}`);
  };
  stage.onDispose(editor.on('camera', show));
  const host = editor.container;
  host.addEventListener(
    'pointermove',
    (e) => {
      const r = host.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      show();
    },
    { signal: stage.signal },
  );
  host.addEventListener('pointerleave', () => { pointer = null; show(); }, { signal: stage.signal });
  show();

  const mid = () => {
    const { w, h } = editor.viewSize();
    return { x: w / 2, y: h / 2 };
  };
  stage.button('Zoom in', { onClick: () => editor.zoomAt(mid().x, mid().y, 1.5, { animate: 220 }) });
  stage.button('Zoom out', { onClick: () => editor.zoomAt(mid().x, mid().y, 1 / 1.5, { animate: 220 }) });
  stage.button('Pan left', { onClick: () => editor.pan(-120, 0) });
  stage.button('Pan right', { onClick: () => editor.pan(120, 0) });
  stage.button('Pan up', { onClick: () => editor.pan(0, -90) });
  stage.button('Pan down', { onClick: () => editor.pan(0, 90) });
  stage.button('setCamera, animated', {
    onClick: () => {
      const c = editor.camera;
      editor.setCamera({ z: c.z * 1.3, x: c.x - 80, y: c.y - 40 }, { animate: 700 });
    },
  });
  stage.button('Home', { onClick: () => editor.setCamera(home(), { animate: 500 }) });

  stage.play(async () => {
    do {
      editor.setCamera(home());
      step = 'setCamera({ x, y, z })';
      show();
      await stage.wait(1400);
      const { w, h } = editor.viewSize();
      step = `zoomAt(${Math.round(w * 0.25)}, ${Math.round(h * 0.4)}, 2.4)`;
      editor.zoomAt(w * 0.25, h * 0.4, 2.4, { animate: 900 });
      await stage.wait(1700);
      step = 'pan(-6, 0) every frame';
      for (let i = 0; i < 60; i++) {
        editor.pan(-6, i < 30 ? 1.2 : -1.2);
        await stage.wait(16);
      }
      await stage.wait(500);
      step = 'setCamera(home, { animate: 800 })';
      editor.setCamera(home(), { animate: 800 });
      await stage.wait(2200);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
