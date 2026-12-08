// setCaptureCanvas mirrors clean board pixels into our canvas
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Draw and select shapes on the left. The right canvas is fed by setCaptureCanvas: the same pixels without the selection frame.',
  });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'the board' }),
      theme: 'dark',
      grid: 'dots',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  const hand = createGhost(stage, editor);
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 480, h: 300 }));

  // The target canvas, sized to its pane in device pixels: the board contain-fits its view into it.
  const cell = stage.pane({ label: 'capture canvas' });
  const dpr = window.devicePixelRatio || 1;
  const cap = document.createElement('canvas');
  cap.width = Math.round((cell.clientWidth || 140) * dpr);
  cap.height = Math.round((cell.clientHeight || 200) * dpr);
  cap.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  cell.append(cap);
  editor.setCaptureCanvas(cap);
  stage.onDispose(() => editor.setCaptureCanvas(null));

  // The documented heartbeat: renderCaptureTick repaints only the capture canvas, so a stream
  // taken from it keeps getting frames while the board is idle.
  let ticks = 0;
  let beat = true;
  stage.frame(() => {
    if (!beat) return;
    editor.renderCaptureTick();
    ticks++;
  });
  stage.toggle('renderCaptureTick every frame', { checked: true, onChange: (on) => (beat = on) });
  stage.toggle('capture on', {
    checked: true,
    onChange: (on) => {
      editor.setCaptureCanvas(on ? cap : null);
      stage.info(`setCaptureCanvas(${on ? 'canvas' : 'null'})`);
    },
  });
  stage.every(500, () => stage.info(`capture canvas ${cap.width}x${cap.height}\nrenderCaptureTick() calls: ${ticks}`));

  stage.play(async () => {
    do {
      editor.clearBoard();
      editor.setSelection([]);
      editor.setStyle('color', 'light-blue');
      editor.setStyle('fill', 'semi');
      editor.setGeoKind('ellipse');
      editor.setTool('geo');
      stage.say('select a shape: the frame shows on the board only');
      await hand.drag([[50, 40], [210, 150]], { ms: 450 });
      await stage.wait(900);
      editor.setSelection([]);
      editor.setStyle('color', 'orange');
      editor.setTool('draw');
      stage.say('ink lands on both');
      await hand.drag(wave(300, 22, 2).map(([x, y]) => [x + 90, y + 220] as const), { ms: 1100 });
      editor.setSelection([]);
      editor.setStyle('color', 'light-green');
      await hand.drag(loops(180, 30, 3).map(([x, y]) => [x + 270, y + 90] as const), { ms: 1100 });
      hand.hide();
      editor.selectAll();
      stage.say('everything selected, the capture stays clean');
      await stage.wait(2200);
      editor.setSelection([]);
    } while (stage.preview);
    editor.setTool('select');
  });

  return stage.dispose;
};


export default mount;
