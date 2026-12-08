// Select all, duplicate, nudge, reorder, delete and undo, each by its key
import { createQuickdraw, type Snapshot } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a shape on the board, then try ⌘D, the arrow keys (with Shift), ] and [, Backspace and ⌘Z. On Windows and Linux ⌘ is Ctrl.' });
  const board = stage.own(
    createQuickdraw({ container: stage.pane(), theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }),
  );
  const { editor } = board;
  const { store } = editor;
  const hand = createGhost(stage, editor);
  const start: Snapshot = { document: { store: Object.fromEntries(sampleBoard().map((r) => [r.id, r])) } };

  const show = () =>
    stage.info(`selected ${editor.selection.size}   records ${store.size}   undo steps ${store.undos.length}   redo steps ${store.redos.length}`);
  stage.onDispose(editor.on('selection', show));
  stage.onDispose(store.listen(show));

  const press = async (text: string, key: string, o: { meta?: boolean; shift?: boolean } = {}) => {
    stage.say(text);
    await hand.key(key, o);
    show();
  };

  stage.play(async () => {
    do {
      store.loadSnapshot(start, 'remote'); // a fresh board, with empty history
      editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 380 }));
      editor.setTool('select');
      await press('⌘A  select everything', 'a', { meta: true });
      await press('Esc  drop the selection', 'Escape');
      stage.say('click a box to select it');
      await hand.tap(75, 155);
      await press('⌘D  duplicate (the copy is selected)', 'd', { meta: true });
      await press('→  nudge 4px', 'ArrowRight');
      await press('→', 'ArrowRight');
      await press('⇧↓  nudge 32px', 'ArrowDown', { shift: true });
      await press('⇧↓', 'ArrowDown', { shift: true });
      await press(']  bring to front', ']');
      await press('[  send to back', '[');
      await press('⌫  delete the selection', 'Backspace');
      await press('⌘Z  undo the delete', 'z', { meta: true });
      await press('⇧⌘Z  redo it', 'z', { meta: true, shift: true });
      hand.hide();
      await stage.wait(2000);
    } while (stage.preview);
    stage.say('Your turn: click a shape and press a key.');
  });

  show();
  return stage.dispose;
};

export default mount;
