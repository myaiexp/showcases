// store.getSnapshot() is plain JSON: shown live, saved to a string and loaded back
import { createQuickdraw, type Snapshot } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

// Freehand points are long lists of numbers, so the readout abbreviates them. The bytes it
// reports are those of the real, unabbreviated JSON.
const pretty = (snap: Snapshot): string =>
  JSON.stringify(snap, (key, value) => (key === 'pts' && Array.isArray(value) ? `[${value.length / 3} points × x, y, pressure]` : value), 2);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw something, press Save, scribble on, then Restore: the board returns to the saved JSON.' });
  const board = stage.own(
    createQuickdraw({ container: stage.pane({ grow: 1 }), theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }),
  );
  const { editor } = board;
  const { store } = editor;
  const hand = createGhost(stage, editor);

  // Cards have no readout panel, so a second pane shows the JSON next to the board.
  let jsonPane: HTMLPreElement | null = null;
  if (stage.preview) {
    const cell = stage.pane({ grow: 0.9 });
    jsonPane = document.createElement('pre');
    jsonPane.style.cssText = `position:absolute;inset:0;margin:0;padding:4px 6px;overflow:hidden;background:#12141a;
      font:8px/1.25 ui-monospace,monospace;color:#9fe3b0;white-space:pre`;
    cell.append(jsonPane);
  }

  let saved: string | null = null;
  const show = () => {
    const snap = store.getSnapshot();
    const text = pretty(snap);
    const bytes = JSON.stringify(snap).length;
    if (jsonPane) jsonPane.textContent = text;
    else stage.info(`${store.size} records, ${bytes.toLocaleString()} bytes of JSON${saved ? `, saved copy ${saved.length.toLocaleString()} bytes` : ''}\n${text}`);
  };
  stage.onDispose(store.listen(show));

  const save = () => {
    saved = JSON.stringify(store.getSnapshot()); // a string: put it anywhere
    stage.say(`saved ${saved.length.toLocaleString()} bytes`);
    show();
  };
  const restore = () => {
    if (!saved) return stage.say('Nothing saved yet.');
    store.loadSnapshot(JSON.parse(saved), 'remote');
    stage.say(`restored ${store.size} records from the saved string`);
    show();
  };
  stage.button('Save', { onClick: save });
  stage.button('Restore', { onClick: restore });
  stage.button('Clear', { onClick: () => editor.clearBoard() });

  const view = { x: 0, y: 0, w: 640, h: 360 };
  stage.play(async () => {
    do {
      editor.clearBoard();
      editor.setCamera(cameraFor(editor, view));
      editor.setTool('draw');
      stage.say('getSnapshot() after each stroke');
      await hand.drag(wave(400, 26, 2).map(([x, y]) => [x + 120, y + 80] as const), { ms: 900 });
      save();
      await stage.wait(500);
      await hand.drag(loops(400, 44).map(([x, y]) => [x + 120, y + 230] as const), { ms: 1000 });
      stage.say(`${store.size} records now, one saved`);
      await stage.wait(900);
      editor.clearBoard();
      stage.say('board cleared');
      await stage.wait(700);
      restore();
      hand.hide();
      await stage.wait(2200);
    } while (stage.preview);
  });

  show();
  return stage.dispose;
};

export default mount;
