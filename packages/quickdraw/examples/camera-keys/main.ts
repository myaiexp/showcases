// Zoom in, zoom out, reset to 100% and fit to content, each from the keyboard
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the board and try ⌘+, ⌘−, ⇧1 and ⇧0. On Windows and Linux ⌘ is Ctrl. The wheel pans; ⌘ and the wheel zooms.' });
  const board = stage.own(
    createQuickdraw({ container: stage.pane(), theme: 'dark', grid: 'lines', hideUi: stage.preview, watermark: !stage.preview }),
  );
  const { editor } = board;
  const hand = createGhost(stage, editor);
  for (const rec of sampleBoard()) editor.store.put(rec, 'remote');
  editor.fitContent();

  let said = 'zoom to fit';
  const show = () => {
    const { x, y, z } = editor.camera;
    stage.say(`${said}  ·  zoom ${Math.round(z * 100)}%`);
    stage.info(`editor.camera  x ${x.toFixed(1)}  y ${y.toFixed(1)}  z ${z.toFixed(3)}`);
  };
  stage.onDispose(editor.on('camera', show));
  show();

  const press = async (text: string, key: string, label: string, o: { meta?: boolean; shift?: boolean } = {}) => {
    said = text;
    await hand.key(key, { ...o, label });
    await stage.wait(300); // let the animated zoom settle
  };

  stage.play(async () => {
    do {
      editor.fitContent();
      await stage.wait(500);
      await press('⌘+  zoom in', '=', '⌘+', { meta: true });
      await press('⌘+  zoom in', '=', '⌘+', { meta: true });
      await press('⌘+  zoom in', '=', '⌘+', { meta: true });
      await press('⌘−  zoom out', '-', '⌘−', { meta: true });
      await press('⇧0  back to 100%', '0', '⇧0', { shift: true });
      await press('⌘−  zoom out', '-', '⌘−', { meta: true });
      await press('⇧1  zoom to fit', '!', '⇧1', { shift: true });
      hand.hide();
      await stage.wait(1800);
    } while (stage.preview);
    said = 'your turn';
    show();
  });

  return stage.dispose;
};

export default mount;
