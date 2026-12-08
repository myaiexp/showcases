// A board joins late: getSnapshot, loadSnapshot as remote, then live diffs
import { createQuickdraw, type QuickdrawInstance } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost, type Pt } from '../../shared/ghost.ts';
import { loops, spiral, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const shift = (pts: readonly (readonly [number, number])[], dx: number, dy: number): Pt[] => pts.map(([x, y]) => [x + dx, y + dy]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw on the host, then let the second board join: it starts from a snapshot, then follows live diffs.' });
  const view = { x: 0, y: 0, w: 640, h: 360 };

  const host = stage.own(
    createQuickdraw({ container: stage.pane({ label: 'host' }), theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }),
  );
  host.editor.setCamera(cameraFor(host.editor, view));
  const hand = createGhost(stage, host.editor);

  const joinerContainer = stage.pane({ label: 'late joiner' });
  const waiting = document.createElement('div');
  waiting.textContent = 'not connected yet';
  waiting.style.cssText = `position:absolute;inset:0;display:grid;place-items:center;font:600 ${stage.preview ? 12 : 15}px ui-monospace,monospace;
    color:#8a8f98;background:#16181d;border:2px dashed #3a3f48;box-sizing:border-box`;
  joinerContainer.append(waiting);

  let joiner: QuickdrawInstance | undefined;
  const unlisten: (() => void)[] = [];
  stage.onDispose(() => unlisten.splice(0).forEach((off) => off()));

  const join = () => {
    if (joiner) return;
    joiner = stage.own(createQuickdraw({ container: joinerContainer, theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: false }));
    waiting.remove();
    const mine = joiner.editor;
    // 1. catch up: the whole document, as a remote load so it never lands in the joiner's undo
    const snap = host.editor.store.getSnapshot();
    mine.store.loadSnapshot(snap, 'remote');
    mine.setCamera(cameraFor(mine, view));
    // 2. stay up to date: from here on, diffs both ways
    unlisten.push(
      host.editor.store.listen((diff) => mine.store.applyDiff(diff, 'remote'), { source: 'user' }),
      mine.store.listen((diff) => host.editor.store.applyDiff(diff, 'remote'), { source: 'user' }),
    );
    stage.say(`joined: loadSnapshot brought ${Object.keys(snap.document.store).length} records, diffs follow`);
    report();
  };
  const leave = () => {
    for (const off of unlisten.splice(0)) off();
    if (joiner) stage.forget(joiner).destroy();
    joiner = undefined;
    joinerContainer.append(waiting);
    report();
  };
  const report = () =>
    stage.info(
      `host records     ${host.editor.store.size}\nlate joiner      ${joiner ? `${joiner.editor.store.size} records (connected)` : 'not connected'}`,
    );
  stage.onDispose(host.editor.store.listen(report));
  stage.button('Join', { onClick: join });
  stage.button('Leave', { onClick: leave });
  report();

  stage.play(async () => {
    do {
      leave();
      host.editor.clearBoard();
      host.editor.setTool('draw');
      stage.say('the host draws; nobody else is here');
      await hand.drag(shift(wave(320, 26, 2), 40, 90), { ms: 1000 });
      await hand.drag(shift(spiral(60, 2.5), 500, 100), { ms: 800 });
      await hand.drag(shift(loops(300, 40), 60, 240), { ms: 1000 });
      await stage.wait(500);
      stage.say('a board joins: getSnapshot → loadSnapshot(snap, "remote")');
      join();
      await stage.wait(1600);
      stage.say('and now diffs arrive live');
      await hand.drag(shift(wave(240, 20, 3), 340, 310), { ms: 1000 });
      hand.hide();
      await stage.wait(2200);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
