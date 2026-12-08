// editor.renderScene into a second canvas: a live loupe
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, spiral, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw on the board: the inset is a second renderScene call, magnified around your pointer.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'dots',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  const hand = createGhost(stage, editor);
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 560, h: 330 }));

  // The inset: a plain canvas in the corner, sized in device pixels.
  const iw = stage.preview ? 104 : 230;
  const ih = stage.preview ? 80 : 170;
  const dpr = window.devicePixelRatio || 1;
  const inset = document.createElement('canvas');
  inset.width = Math.round(iw * dpr);
  inset.height = Math.round(ih * dpr);
  inset.style.cssText = `position:absolute;right:8px;top:8px;width:${iw}px;height:${ih}px;z-index:30;border-radius:8px;
    border:2px solid #ffd166;box-shadow:0 4px 14px rgba(0,0,0,0.5);pointer-events:none;box-sizing:content-box`;
  stage.root.append(inset);
  const g = inset.getContext('2d')!;

  // Where the pointer last was, in page space: the scripted pointer and a real mouse both send pointermove.
  let focus = { x: 280, y: 165 };
  const host = editor.container;
  host.addEventListener(
    'pointermove',
    (e) => {
      const r = host.getBoundingClientRect();
      focus = editor.screenToPage(e.clientX - r.left, e.clientY - r.top);
    },
    { signal: stage.signal },
  );

  let zoom = stage.preview ? 3 : 3.5;
  stage.slider('inset zoom', { min: 1, max: 8, step: 0.1, value: zoom, format: (v) => `${v.toFixed(1)}x`, onInput: (v) => (zoom = v) });
  stage.button('Clear', { onClick: () => editor.clearBoard() });

  // Every frame: renderScene(ctx, camera, width, height, { dpr }), with a camera centered on the focus.
  stage.frame(() => {
    const cam = { z: zoom, x: iw / 2 / zoom - focus.x, y: ih / 2 / zoom - focus.y };
    editor.renderScene(g, cam, iw, ih, { dpr });
    g.setTransform(1, 0, 0, 1, 0, 0);
    // a crosshair at the middle: the focus point
    g.strokeStyle = 'rgba(255,209,102,0.9)';
    g.lineWidth = dpr;
    g.beginPath();
    g.moveTo((iw / 2 - 7) * dpr, (ih / 2) * dpr);
    g.lineTo((iw / 2 + 7) * dpr, (ih / 2) * dpr);
    g.moveTo((iw / 2) * dpr, (ih / 2 - 7) * dpr);
    g.lineTo((iw / 2) * dpr, (ih / 2 + 7) * dpr);
    g.stroke();
  });
  stage.info(`editor.renderScene(ctx, { x, y, z: ${zoom} }, ${iw}, ${ih}, { dpr: ${dpr} })  ->  second canvas, same document`);

  stage.play(async () => {
    do {
      editor.clearBoard();
      editor.setSelection([]);
      editor.setStyle('color', 'light-blue');
      editor.setTool('draw');
      stage.say('the board draws; the inset zooms in');
      await hand.drag(wave(300, 24, 2.5).map(([x, y]) => [x + 40, y + 70] as const), { ms: 1300 });
      editor.setSelection([]);
      editor.setStyle('color', 'orange');
      await hand.drag(spiral(55, 2.5).map(([x, y]) => [x + 440, y + 90] as const), { ms: 1500 });
      editor.setSelection([]);
      editor.setStyle('color', 'light-green');
      await hand.drag(loops(400, 34, 6).map(([x, y]) => [x + 80, y + 250] as const), { ms: 1900 });
      hand.hide();
      await stage.wait(1600);
    } while (stage.preview);
    editor.setTool('draw');
  });

  return stage.dispose;
};

export default mount;
