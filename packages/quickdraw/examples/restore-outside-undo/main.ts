// loadSnapshot and applyDiff, remote or user: what each does to undo
import { createQuickdraw, type Diff, type ShapeRecord, type Snapshot } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { sampleBoard, trail, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Each button first leaves one undoable edit on the board, then runs the call and reports the undo stack. Loading a snapshot clears history whatever its source; applying a diff follows the source.',
  });
  const board = stage.own(
    createQuickdraw({ container: stage.pane(), theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }),
  );
  const { editor } = board;
  const { store } = editor;

  // The saved document: the sample board as { document: { store } }.
  const snapshot: Snapshot = { document: { store: Object.fromEntries(sampleBoard().map((r) => [r.id, r])) } };
  const view = { x: 0, y: 0, w: 640, h: 380 };
  editor.setCamera(cameraFor(editor, view));

  // A one-record diff: a stroke that is not in the snapshot.
  const strokeDiff = (): Diff => {
    const rec: ShapeRecord = {
      id: 'shape:restore-demo-stroke',
      typeName: 'shape',
      type: 'draw',
      x: 120,
      y: 330,
      rot: 0,
      z: 50,
      props: { pts: trail(wave(400, 20, 3)), color: 'orange', size: 'l', dash: 'draw', done: true },
    };
    return { added: { [rec.id]: rec }, removed: {}, updated: {} };
  };

  let seen = '';
  stage.onDispose(store.listen((_d, source) => (seen += `${seen ? ', ' : ''}'${source}'`)));

  const run = (label: string, action: () => void) => {
    // Put the board in a known state with exactly one user edit on the undo stack.
    store.loadSnapshot(snapshot, 'remote');
    store.put(
      {
        id: 'shape:restore-demo-edit',
        typeName: 'shape',
        type: 'text',
        x: 330,
        y: 20,
        rot: 0,
        z: 60,
        props: { text: 'my edit', color: 'red', size: 'l', font: 'draw', autosize: true, scale: 1 },
      },
      'user',
    );
    const before = store.undos.length;
    seen = '';
    action();
    stage.say(`${label}: undo stack ${before} → ${store.undos.length}`);
    stage.info(
      `${label}\nlisteners saw source  ${seen}\nstore.undos.length    ${before} → ${store.undos.length}\nstore.canUndo         ${store.canUndo}\nrecords               ${store.size}`,
    );
  };
  const actions: [string, () => void][] = [
    ["loadSnapshot(snap, 'remote')", () => store.loadSnapshot(snapshot, 'remote')],
    ["loadSnapshot(snap, 'user')", () => store.loadSnapshot(snapshot, 'user')],
    ["applyDiff(diff, 'remote')", () => store.applyDiff(strokeDiff(), 'remote')],
    ["applyDiff(diff, 'user')", () => store.applyDiff(strokeDiff(), 'user')],
  ];
  for (const [label, action] of actions) stage.button(label, { onClick: () => run(label, action) });
  stage.button('Undo', { onClick: () => store.undo() });

  // A card walks the four calls one after another.
  if (stage.preview) {
    stage.every(2300, (i) => {
      const [label, action] = actions[(i + 1) % actions.length]!;
      run(label, action);
    });
  }
  run(...actions[0]!);
  if (!stage.preview) stage.say('Press a button to see what each call does to history.');

  return stage.dispose;
};

export default mount;
