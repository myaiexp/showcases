// store.transact makes many writes one diff and one undo entry
import { createQuickdraw, Store, type ColorId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS: ColorId[] = ['red', 'orange', 'yellow', 'green', 'light-green', 'light-blue', 'blue', 'violet', 'light-violet', 'light-red', 'grey', 'black'];
// Twelve small boxes in a 4 by 3 grid.
const boxes = (): ShapeRecord[] =>
  COLORS.map((color, i) => ({
    id: `shape:tx-${i}`,
    typeName: 'shape',
    type: 'geo',
    x: (i % 4) * 90,
    y: Math.floor(i / 4) * 80,
    rot: 0,
    z: i + 1,
    props: { geo: 'rectangle', w: 76, h: 64, color, size: 'm', dash: 'draw', fill: 'solid', font: 'draw', label: String(i + 1) },
  }));

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Write the same twelve shapes both ways, then undo once on each board.' });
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
    board.editor.setCamera(cameraFor(board.editor, { x: -4, y: -4, w: 354, h: 244 }, 0.1));
    const stats = { diffs: 0 };
    stage.onDispose(store.listen(() => stats.diffs++));
    return { store, stats };
  };
  const plain = side('twelve store.put calls', !stage.preview);
  const batched = side('store.transact(() => ...)', false);

  const report = () => {
    const line = (name: string, s: { store: Store; stats: { diffs: number } }) =>
      `${name.padEnd(22)} ${String(s.stats.diffs).padStart(2)} diffs   ${String(s.store.undos.length).padStart(2)} undo entries`;
    stage.info(`${line('separate puts', plain)}\n${line('inside transact', batched)}`);
    stage.say(`puts: ${plain.stats.diffs} diffs, ${plain.store.undos.length} undos | transact: ${batched.stats.diffs}, ${batched.store.undos.length}`);
  };
  stage.onDispose(plain.store.listen(report));
  stage.onDispose(batched.store.listen(report));

  const reset = () => {
    for (const s of [plain, batched]) {
      s.store.loadSnapshot({ document: { store: {} } }, 'remote');
      s.stats.diffs = 0;
    }
    report();
  };
  const write = () => {
    const recs = boxes();
    for (const r of recs) plain.store.put(r);
    batched.store.transact(() => {
      for (const r of recs) batched.store.put(r);
    });
  };
  // One undo on each side; the plain side needs twelve to empty the board.
  const undoOnce = () => {
    plain.store.undo();
    batched.store.undo();
  };
  stage.button('Write twelve shapes', { onClick: write });
  stage.button('Undo once on each', { onClick: undoOnce });
  stage.button('Reset', { onClick: reset });
  reset();

  stage.play(async () => {
    if (!stage.preview) return;
    for (;;) {
      reset();
      await stage.wait(700);
      write();
      await stage.wait(1500);
      undoOnce();
      await stage.wait(1500);
      for (let i = 0; i < 11; i++) {
        plain.store.undo();
        await stage.wait(110);
      }
      await stage.wait(900);
    }
  });

  return stage.dispose;
};

export default mount;
