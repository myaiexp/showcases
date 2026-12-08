// A hand presses D I E K A L G O R V and the tool follows each key
import { createQuickdraw, type ColorId } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost, type Pt } from '../../shared/ghost.ts';
import { wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

interface Step {
  key: string;
  color?: ColorId;
  path: Pt[];
  ms: number;
}

const steps: Step[] = [
  { key: 'd', color: 'red', path: wave(240, 20, 2).map(([x, y]) => [x + 30, y + 70] as Pt), ms: 800 },
  { key: 'i', color: 'yellow', path: [[30, 118], [270, 118]], ms: 500 },
  { key: 'e', path: [[150, 40], [150, 100]], ms: 400 }, // erases the wave it crosses
  { key: 'k', path: Array.from({ length: 30 }, (_, i) => [470 + Math.cos(i / 4.5) * 80, 85 + Math.sin(i / 4.5) * 50] as Pt), ms: 900 },
  { key: 'a', color: 'violet', path: [[320, 170], [500, 170]], ms: 500 },
  { key: 'l', color: 'green', path: [[320, 215], [500, 250]], ms: 500 },
  { key: 'g', color: 'blue', path: [[30, 170], [150, 250]], ms: 500 },
  { key: 'o', color: 'orange', path: [[180, 170], [290, 250]], ms: 500 },
  { key: 'r', color: 'light-blue', path: [[30, 275], [200, 340]], ms: 500 },
  { key: 'v', path: [[15, 155], [305, 262]], ms: 700 }, // select: a marquee round two shapes
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the board, then press D, I, E, K, A, L, G, R, O or V yourself. T and N open text boxes, so the hand skips them.' });
  const board = stage.own(
    createQuickdraw({ container: stage.pane(), theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }),
  );
  const { editor } = board;
  const hand = createGhost(stage, editor);

  let pressed = '–';
  const show = () => {
    const kind = editor.tool === 'geo' ? ` (${editor.geoKind})` : '';
    stage.say(`key ${pressed.toUpperCase()}  →  tool ${editor.tool}${kind}`);
    stage.info(`last key       ${pressed.toUpperCase()}\neditor.tool    ${editor.tool}${kind}\nselected       ${editor.selection.size}`);
  };
  stage.onDispose(editor.on('tool', show));
  stage.onDispose(editor.on('selection', show));
  show();

  stage.play(async () => {
    do {
      editor.clearBoard();
      editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 360 }));
      editor.setTool('select');
      for (const s of steps) {
        pressed = s.key;
        await hand.key(s.key); // a real keydown on the board, read by the editor's own key handler
        if (s.color) {
          editor.setSelection([]); // the pen, not the last shape
          editor.setStyle('color', s.color);
        }
        await hand.drag(s.path, { ms: s.ms });
      }
      hand.hide();
      await stage.wait(2200);
    } while (stage.preview);
    pressed = 'D';
    editor.setSelection([]);
    editor.setTool('draw');
  });

  return stage.dispose;
};

export default mount;
