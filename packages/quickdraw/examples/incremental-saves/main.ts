// Persist the diff stream beside a base snapshot and replay it to rebuild
import { Store, createQuickdraw, type Snapshot } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, spiral, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left: the board you draw on. Right: a read-only board rebuilt only from the saved base plus the diff log.' });
  const base = { theme: 'dark', grid: 'dots', watermark: false } as const;
  const live = stage.own(
    createQuickdraw({ container: stage.pane({ label: 'live' }), ...base, hideUi: stage.preview, watermark: !stage.preview }),
  );
  const replica = stage.own(createQuickdraw({ container: stage.pane({ label: 'rebuilt from log' }), ...base, readonly: true }));
  const { editor } = live;
  const { store } = editor;
  const view = { x: 0, y: 0, w: 640, h: 380 };
  for (const e of [live.editor, replica.editor]) e.setCamera(cameraFor(e, view));
  const hand = createGhost(stage, live.editor);

  // What a server would keep: one base snapshot and an append-only list of JSON diffs.
  let baseJson = '';
  let log: string[] = [];
  let diffBytes = 0;
  let fullBytes = 0; // what saving a whole snapshot after every change would have written

  const report = () => {
    const same = JSON.stringify(replica.editor.store.getSnapshot()) === JSON.stringify(store.getSnapshot());
    stage.say(`${log.length} diffs, ${diffBytes.toLocaleString()} B  vs  ${fullBytes.toLocaleString()} B as full snapshots`);
    stage.info(
      `base snapshot       ${baseJson.length.toLocaleString()} bytes\ndiff log            ${log.length} entries, ${diffBytes.toLocaleString()} bytes\n` +
        `full-snapshot saves ${fullBytes.toLocaleString()} bytes for the same changes\nreplica equals live ${same}\nlast diff           ${log[log.length - 1]?.slice(0, 160) ?? '-'}`,
    );
  };

  // Every change, including undo, is a diff: append it as a JSON string, and replay it on the replica.
  stage.onDispose(
    store.listen((diff) => {
      const line = JSON.stringify(diff);
      log.push(line);
      diffBytes += line.length;
      fullBytes += JSON.stringify(store.getSnapshot()).length;
      replica.editor.store.applyDiff(JSON.parse(line), 'remote');
      report();
    }),
  );

  const startFrom = (snap: Snapshot) => {
    baseJson = JSON.stringify(snap);
    log = [];
    diffBytes = 0;
    fullBytes = 0;
    replica.editor.store.loadSnapshot(JSON.parse(baseJson), 'remote');
    report();
  };

  // Rebuild from scratch: a new store, the base, then the whole log in order.
  const rebuild = () => {
    const fresh = new Store();
    fresh.loadSnapshot(JSON.parse(baseJson), 'remote');
    for (const line of log) fresh.applyDiff(JSON.parse(line), 'remote');
    const ok = JSON.stringify(fresh.getSnapshot()) === JSON.stringify(store.getSnapshot());
    stage.say(`rebuilt ${fresh.size} records from base + ${log.length} diffs: ${ok ? 'identical to the live board' : 'MISMATCH'}`);
  };
  stage.button('Rebuild from base + log', { onClick: rebuild });
  stage.button('Take new base', { onClick: () => startFrom(store.getSnapshot()) });
  stage.button('Undo', { onClick: () => store.undo() });

  startFrom(store.getSnapshot());

  stage.play(async () => {
    do {
      editor.clearBoard();
      startFrom(store.getSnapshot());
      editor.setTool('draw');
      stage.say('every change is appended as a diff');
      await hand.drag(wave(300, 18, 3).map(([x, y]) => [x + 300, y + 60] as const), { ms: 900 });
      await hand.drag(spiral(55, 2.5).map(([x, y]) => [x + 520, y + 300] as const), { ms: 900 });
      await hand.drag(loops(260, 34).map(([x, y]) => [x + 30, y + 340] as const), { ms: 900 });
      hand.hide();
      await stage.wait(500);
      rebuild();
      await stage.wait(2600);
    } while (stage.preview);
    editor.setTool('draw');
  });

  return stage.dispose;
};

export default mount;
