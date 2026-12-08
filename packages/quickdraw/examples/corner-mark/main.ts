// The corner mark: watermark true beside watermark false
import { Store, createQuickdraw, type QuickdrawInstance } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, sampleBoard, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The mark sits bottom right and wakes on hover. It stays when the toolbar is hidden; watermark: false removes it.' });
  const store = new Store(); // one document, shown by both boards
  for (const rec of sampleBoard()) store.put(rec, 'remote');
  const view = { x: 0, y: 0, w: 640, h: 380 };

  let hideUi = stage.preview;
  const panes = [
    { container: stage.pane({ label: 'watermark: true' }), watermark: true },
    { container: stage.pane({ label: 'watermark: false' }), watermark: false },
  ];
  const boards: QuickdrawInstance[] = [];
  const build = () => {
    for (const b of boards.splice(0)) stage.forget(b).destroy();
    for (const p of panes) {
      const board = stage.own(
        createQuickdraw({
          container: p.container,
          store,
          theme: 'dark',
          grid: 'dots',
          hideUi,
          watermark: p.watermark, // the option this example is about
        }),
      );
      board.editor.setCamera(cameraFor(board.editor, view));
      boards.push(board);
    }
    stage.info(`createQuickdraw({ watermark: true,  hideUi: ${hideUi} })   ← left\ncreateQuickdraw({ watermark: false, hideUi: ${hideUi} })   ← right`);
  };
  build();
  stage.toggle('hideUi', { checked: hideUi, onChange: (v) => ((hideUi = v), build()) });

  // The board stays alive: the ghost draws on the left board, and the right one shows it too.
  const hand = createGhost(stage, boards[0]!.editor);
  stage.play(async () => {
    for (;;) {
      stage.say('left: the mark · right: no mark');
      const { editor } = boards[0]!;
      editor.setTool('draw');
      await hand.drag(wave(300, 18, 3).map(([x, y]) => [x + 160, y + 42] as const), { ms: 1000 });
      await hand.drag(loops(260, 30, 3).map(([x, y]) => [x + 330, y + 352] as const), { ms: 1000 });
      hand.hide();
      if (!stage.preview) break; // the full view keeps what was drawn
      await stage.wait(1800);
      editor.store.undo();
      editor.store.undo();
      await stage.wait(600);
    }
  });

  return stage.dispose;
};

export default mount;
