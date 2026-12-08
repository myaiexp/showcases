// composeDiff squashes a diff stream into one for a second board
import { composeDiff, createQuickdraw, isDiffEmpty, Store, type Diff } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const empty = (): Diff => ({ added: {}, removed: {}, updated: {} });
const count = (d: Diff) => `+${Object.keys(d.added).length} -${Object.keys(d.removed).length} ~${Object.keys(d.updated).length}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    direction: 'column',
    hint: 'Draw on the top board, then squash: every diff so far becomes one, and the bottom board applies just that.',
  });
  const source = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'recorded: every diff' }),
      theme: 'dark',
      grid: 'dots',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const target = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'one composed diff' }),
      store: new Store(),
      theme: 'dark',
      grid: 'dots',
      readonly: true,
      watermark: false,
    }),
  );
  const { editor } = source;
  const view = { x: 0, y: 0, w: 560, h: 230 };
  for (const b of [source, target]) b.editor.setCamera(cameraFor(b.editor, view, 0.03));
  const hand = createGhost(stage, editor);

  // Every local diff is kept as it arrives, and also folded into one running composed diff.
  let diffs = 0;
  let bytes = 0;
  let composed = empty();
  let recording = true;
  stage.onDispose(
    editor.store.listen(
      (d) => {
        if (!recording) return;
        diffs++;
        bytes += JSON.stringify(d).length;
        composed = composeDiff(composed, d);
        const squashed = JSON.stringify(composed).length;
        stage.info(`${diffs} diffs recorded, ${bytes} bytes as JSON\ncomposeDiff over all of them: ${count(composed)}, ${squashed} bytes`);
        if (stage.preview) stage.say(`${diffs} diffs -> composeDiff -> ${count(composed)}`);
      },
      { source: 'user' },
    ),
  );

  const squash = () => {
    // One diff, one transaction on the other store.
    target.editor.store.loadSnapshot({ document: { store: {} } }, 'remote');
    if (!isDiffEmpty(composed)) target.editor.store.applyDiff(composed, 'remote');
  };
  const reset = () => {
    recording = false;
    editor.store.loadSnapshot({ document: { store: {} } }, 'remote');
    target.editor.store.loadSnapshot({ document: { store: {} } }, 'remote');
    recording = true;
    diffs = 0;
    bytes = 0;
    composed = empty();
    stage.info('0 diffs recorded');
  };
  stage.button('Squash and send', { onClick: squash });
  stage.button('Reset', { onClick: reset });

  stage.play(async () => {
    do {
      reset();
      editor.setSelection([]);
      editor.setStyle('color', 'light-blue');
      editor.setTool('draw');
      await hand.drag(wave(300, 24, 2).map(([x, y]) => [x + 30, y + 50] as const), { ms: 800 });
      editor.setSelection([]);
      editor.setStyle('color', 'orange');
      editor.setStyle('fill', 'semi');
      editor.setGeoKind('rectangle');
      editor.setTool('geo');
      await hand.drag([[380, 40], [520, 130]], { ms: 450 });
      // Moving the box adds updates to the stream that composeDiff folds back into the one added record.
      await hand.drag([[450, 85], [440, 150]], { ms: 450 });
      editor.setSelection([]);
      editor.setStyle('color', 'grey');
      editor.setTool('arrow');
      await hand.drag([[40, 170], [330, 200]], { ms: 450 });
      // An arrow drawn and then erased: its add and its remove cancel out inside the composed diff.
      editor.setTool('eraser');
      await hand.drag([[150, 175], [260, 195]], { ms: 400 });
      editor.setTool('select');
      hand.hide();
      await stage.wait(500);
      squash();
      await stage.wait(2800);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
