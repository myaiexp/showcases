// board.destroy() then a new board on the same store: the drawing survives
import { Store, createQuickdraw, type Editor, type QuickdrawInstance } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, spiral, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The store keeps the drawing while no board exists. Camera, tool and selection are editor state, so they reset.' });
  const container = stage.pane();
  const store = new Store();

  let board: QuickdrawInstance | undefined;
  const gone = document.createElement('div');
  gone.textContent = 'no board here';
  gone.style.cssText = `position:absolute;inset:0;display:grid;place-items:center;font:600 ${stage.preview ? 13 : 16}px ui-monospace,monospace;
    color:#8a8f98;background:#16181d;border:2px dashed #3a3f48;box-sizing:border-box`;

  const view = { x: 0, y: 0, w: 640, h: 360 };
  const remount = () => {
    if (board) return;
    gone.remove();
    board = stage.own(createQuickdraw({ container, store, theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }));
    board.editor.setCamera(cameraFor(board.editor, view)); // a new editor starts at the default camera
    report();
  };
  const destroy = () => {
    if (!board) return;
    stage.forget(board).destroy(); // off the stage cleanup list, then gone
    board = undefined;
    container.append(gone);
    report();
  };
  const report = () => {
    gone.textContent = `no board · ${store.size} records still in the store`;
    stage.info(`board           ${board ? 'mounted' : 'destroyed'}\nstore.size      ${store.size}\nstore.undos     ${store.undos.length}  (history lives in the store too)`);
  };
  stage.onDispose(store.listen(report));

  remount();
  stage.button('Destroy board', { onClick: destroy });
  stage.button('Remount', { onClick: remount });

  // The ghost needs an editor, and every remount makes a new one: this stand-in forwards to the live one.
  const live = new Proxy({} as Editor, {
    get(_t, key) {
      const value: unknown = Reflect.get(board!.editor, key);
      return typeof value === 'function' ? value.bind(board!.editor) : value;
    },
  });
  const hand = createGhost(stage, live);

  stage.play(async () => {
    do {
      store.loadSnapshot({ document: { store: {} } }, 'remote');
      remount();
      stage.say('draw on the board');
      await hand.drag(wave(300, 24, 2).map(([x, y]) => [x + 40, y + 80] as const), { ms: 1000 });
      await hand.drag(spiral(70, 2.5).map(([x, y]) => [x + 480, y + 120] as const), { ms: 900 });
      await hand.drag(loops(360, 40).map(([x, y]) => [x + 100, y + 280] as const), { ms: 1100 });
      hand.hide();
      await stage.wait(600);
      stage.say('board.destroy()');
      destroy();
      await stage.wait(1500);
      stage.say('createQuickdraw({ container, store }) again');
      remount();
      await stage.wait(2600);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
