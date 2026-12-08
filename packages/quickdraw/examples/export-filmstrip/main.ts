// Every second stroke is exported with exportImage into a filmstrip
import { createQuickdraw, type ColorId } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost, type Pt } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const ring = (cx: number, cy: number, r: number, n = 36): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2 - 1.6) * r, cy + Math.sin((i / n) * Math.PI * 2 - 1.6) * r]);
const zig = (x: number, y: number, dx: number, dy: number, n: number): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => [x + i * dx, y + (i % 2 ? dy : 0)]);

// A little scene, one gesture per entry.
const strokes: { color: ColorId; path: Pt[]; ms: number }[] = [
  { color: 'green', path: [[40, 310], [600, 310]], ms: 500 },
  { color: 'orange', path: [[160, 310], [160, 200], [300, 200], [300, 310]], ms: 800 },
  { color: 'red', path: [[135, 205], [230, 120], [325, 205], [135, 205]], ms: 800 },
  { color: 'blue', path: [[210, 310], [210, 245], [250, 245], [250, 310]], ms: 600 },
  { color: 'yellow', path: ring(500, 95, 42), ms: 800 },
  { color: 'yellow', path: zig(440, 160, 12, 14, 10), ms: 600 },
  { color: 'light-green', path: ring(430, 230, 50), ms: 800 },
  { color: 'grey', path: [[430, 280], [430, 310]], ms: 300 },
  { color: 'light-blue', path: Array.from({ length: 24 }, (_, i) => [270 + Math.sin(i / 2.5) * 14, 190 - i * 5] as Pt), ms: 700 },
  { color: 'black', path: [[330, 70], [350, 56], [370, 70], [390, 56], [410, 70]], ms: 500 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Every second stroke, the board is exported with exportImage and the frame joins the strip.' });
  const boardPane = stage.pane({ grow: 3.2 });
  const film = stage.pane({ grow: 1 });
  film.style.cssText += ';display:flex;gap:4px;padding:4px;box-sizing:border-box;background:#101216';

  const board = stage.own(
    createQuickdraw({ container: boardPane, theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }),
  );
  const { editor } = board;
  const hand = createGhost(stage, editor);
  const view = { x: 0, y: 20, w: 640, h: 310 };

  const frames: { el: HTMLImageElement; url: string }[] = [];
  const clearFilm = () => {
    for (const f of frames.splice(0)) {
      f.el.remove();
      URL.revokeObjectURL(f.url);
    }
  };
  stage.onDispose(clearFilm);
  const snap = async (label: string) => {
    // The call: the whole board so far, on paper, at half scale to keep frames light.
    const blob = await editor.exportImage({ background: true, scale: 0.5, margin: 20 });
    if (!blob || stage.disposed) return;
    const url = URL.createObjectURL(blob);
    const img = document.createElement('img');
    img.src = url;
    img.title = label;
    img.style.cssText = 'flex:1 1 0;min-width:0;height:100%;object-fit:contain;border-radius:3px;outline:1px solid rgba(255,255,255,0.18);background:#16181d';
    film.append(img);
    frames.push({ el: img, url });
    stage.info(`${frames.length} frames exported\nlast: ${label}, ${blob.size.toLocaleString()} bytes\n` + 'editor.exportImage({ background: true, scale: 0.5, margin: 20 })');
  };

  let running = false;
  const take = async () => {
    if (running) return;
    running = true;
    clearFilm();
    editor.clearBoard();
    editor.setCamera(cameraFor(editor, view));
    editor.setTool('draw');
    for (const [i, s] of strokes.entries()) {
      editor.setSelection([]);
      editor.setStyle('color', s.color);
      editor.setStyle('size', 'm');
      stage.say(`stroke ${i + 1} of ${strokes.length}`);
      await hand.drag(s.path, { ms: s.ms });
      if (i % 2 === 1) {
        await snap(`after stroke ${i + 1}`);
        stage.say(`stroke ${i + 1}: frame ${frames.length} exported`);
      }
    }
    hand.hide();
    stage.say(`${frames.length} frames in the strip`);
    running = false;
  };
  stage.button('Replay', { onClick: () => void take() });

  stage.play(async () => {
    do {
      await take();
      await stage.wait(2600);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
