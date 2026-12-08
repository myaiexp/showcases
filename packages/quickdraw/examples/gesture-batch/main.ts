// beginBatch and endBatch make a 120-point stroke one undo
import { createQuickdraw, Store } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { spiral, trail } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const POINTS = spiral(85, 2.2, 119);
const ID = 'shape:gb-stroke';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Both boards grow the same stroke one point at a time. Undo once and compare.' });
  const side = (label: string, watermark: boolean) => {
    const store = new Store();
    const board = stage.own(
      createQuickdraw({
        container: stage.pane({ label }),
        store,
        theme: 'dark',
        grid: 'dots',
        hideUi: true,
        watermark,
      }),
    );
    board.editor.setCamera(cameraFor(board.editor, { x: -110, y: -110, w: 220, h: 220 }, 0.08));
    return store;
  };
  const plain = side('no batch', !stage.preview);
  const batched = side('beginBatch / endBatch', false);

  const report = () => {
    stage.info(`no batch:   undos.length = ${plain.undos.length}\nbatched:    undos.length = ${batched.undos.length}`);
    stage.say(`undo entries: ${plain.undos.length} vs ${batched.undos.length}`);
  };
  stage.onDispose(plain.listenHistory(report));
  stage.onDispose(batched.listenHistory(report));

  const reset = () => {
    for (const s of [plain, batched]) s.loadSnapshot({ document: { store: {} } }, 'remote');
    report();
  };

  let drawing = false;
  const draw = async () => {
    if (drawing) return;
    drawing = true;
    try {
      reset();
      // The stroke starts as a record with one point and grows by update, like a live pointer would do.
      const rec = (store: Store, color: 'orange' | 'light-green') =>
        store.put({
          id: ID,
          typeName: 'shape',
          type: 'draw',
          x: 0,
          y: 0,
          rot: 0,
          z: 1,
          props: { pts: trail(POINTS.slice(0, 1)), color, size: 'm', dash: 'draw', done: false },
        });
      rec(plain, 'orange');
      batched.beginBatch();
      rec(batched, 'light-green');
      for (let i = 2; i <= POINTS.length; i++) {
        const pts = trail(POINTS.slice(0, i));
        plain.update(ID, { props: { pts } });
        batched.update(ID, { props: { pts } });
        await stage.wait(14);
      }
      batched.update(ID, { props: { done: true } });
      plain.update(ID, { props: { done: true } });
      batched.endBatch();
      report();
    } finally {
      drawing = false;
    }
  };
  const undoOnce = () => {
    plain.undo();
    batched.undo();
  };
  stage.button('Draw both strokes', { onClick: () => stage.play(draw) });
  stage.button('Undo once on each', { onClick: undoOnce });
  stage.button('Reset', { onClick: reset });
  report();

  stage.play(async () => {
    if (!stage.preview) return;
    for (;;) {
      await draw();
      await stage.wait(1000);
      undoOnce();
      await stage.wait(1800);
    }
  });

  return stage.dispose;
};

export default mount;
