// Five strokes, then store.undo() and store.redo() walk through them
import { createQuickdraw, type ColorId } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost, type Pt } from '../../shared/ghost.ts';
import { loops, spiral, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const shift = (pts: readonly (readonly [number, number])[], dx: number, dy: number): Pt[] =>
  pts.map(([x, y]) => [x + dx, y + dy]);

// Five different strokes, each in its own corner of a 640×360 page.
const strokes: { color: ColorId; path: Pt[] }[] = [
  { color: 'red', path: shift(wave(240, 22, 2), 30, 60) },
  { color: 'blue', path: shift(spiral(60, 2.5), 480, 80) },
  { color: 'green', path: shift(loops(260, 36), 40, 190) },
  { color: 'violet', path: [[360, 170], [420, 300], [480, 190], [540, 310], [600, 180]] },
  { color: 'orange', path: shift(wave(300, 14, 4), 200, 330) },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'After the walk, use Undo and Redo, or ⌘Z and ⇧⌘Z on the board.' });
  const board = stage.own(
    createQuickdraw({ container: stage.pane(), theme: 'dark', grid: 'lines', hideUi: stage.preview, watermark: !stage.preview }),
  );
  const { editor } = board;
  const { store } = editor;
  const hand = createGhost(stage, editor);

  let step = '';
  const report = () => {
    stage.say(`${step}  ·  canUndo ${store.canUndo}  ·  canRedo ${store.canRedo}`);
    stage.info(`store.undos.length  ${store.undos.length}\nstore.redos.length  ${store.redos.length}\nstore.canUndo       ${store.canUndo}\nstore.canRedo       ${store.canRedo}`);
  };
  // listenHistory fires when the stacks move, including at the end of a stroke.
  stage.onDispose(store.listenHistory(report));

  stage.button('Undo', { onClick: () => store.undo() });
  stage.button('Redo', { onClick: () => store.redo() });

  stage.play(async () => {
    do {
      // An empty snapshot wipes the board and its history, so every take starts at zero.
      store.loadSnapshot({ document: { store: {} } }, 'remote');
      editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 360 }));
      editor.setTool('draw');
      step = 'drawing';
      for (const s of strokes) {
        editor.setSelection([]);
        editor.setStyle('color', s.color);
        await hand.drag(s.path, { ms: 650 });
        await stage.wait(150);
      }
      hand.hide();
      await stage.wait(700);
      for (let i = 1; i <= strokes.length; i++) {
        store.undo();
        step = `undo ${i}/5`;
        report();
        await stage.wait(650);
      }
      await stage.wait(500);
      for (let i = 1; i <= strokes.length; i++) {
        store.redo();
        step = `redo ${i}/5`;
        report();
        await stage.wait(650);
      }
      await stage.wait(1500);
    } while (stage.preview);
    step = 'your turn';
    report();
  });

  report();
  return stage.dispose;
};

export default mount;
