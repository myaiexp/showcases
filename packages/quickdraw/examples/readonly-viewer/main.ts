// readonly: true, then editor.setReadonly(false) hands the pen back
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { sampleBoard, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Locked, a board ignores the pointer, the wheel and the keyboard. Unlock it to draw.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'dots',
      readonly: true, // view-only, and createQuickdraw hides the toolbar for it
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor, ui } = board;
  const hand = createGhost(stage, editor);
  for (const rec of sampleBoard()) editor.store.put(rec, 'remote');
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 380 }));

  // setReadonly flips the editor, but the toolbar createQuickdraw hid stays hidden until told.
  const lock = (ro: boolean) => {
    editor.setReadonly(ro);
    if (!stage.preview) ui.setHidden(ro);
    toggle?.set(!ro);
  };
  const toggle = stage.toggle('Editable', { checked: false, onChange: (on) => lock(!on) });

  const scribble = wave(300, 20, 3).map(([x, y]) => [x + 170, y + 345] as const);
  stage.play(async () => {
    do {
      lock(true);
      editor.setTool('draw');
      stage.say('readonly: true  (the drag does nothing)');
      await hand.drag(scribble, { ms: 1200 });
      stage.say(`still ${editor.store.size} records`);
      await stage.wait(900);
      lock(false);
      stage.say('editor.setReadonly(false)  (now it draws)');
      await hand.drag(scribble, { ms: 1200 });
      stage.say(`${editor.store.size} records`);
      await stage.wait(1600);
      editor.store.undo();
    } while (stage.preview);
    hand.hide();
  });

  return stage.dispose;
};

export default mount;
