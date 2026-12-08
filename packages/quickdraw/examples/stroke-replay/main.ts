// Record the diff stream, replay with applyDiff and invertDiff
import { createQuickdraw, invertDiff, Store, type Diff } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost, type Pt } from '../../shared/ghost.ts';
import { wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const count = (d: Diff) => `+${Object.keys(d.added).length} -${Object.keys(d.removed).length} ~${Object.keys(d.updated).length}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    direction: 'column',
    hint: 'The top board is drawn by a scripted pointer; every diff is logged. Drag the scrubber to replay them on the bottom board.',
  });
  const live = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'live: store.listen records' }),
      theme: 'dark',
      grid: 'dots',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const replayStore = new Store();
  const replay = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'replay: applyDiff / invertDiff' }),
      store: replayStore,
      theme: 'dark',
      grid: 'dots',
      readonly: true,
      watermark: false,
    }),
  );
  const view = { x: 0, y: 0, w: 590, h: 225 };
  for (const b of [live, replay]) b.editor.setCamera(cameraFor(b.editor, view, 0.03));
  const { editor } = live;
  const hand = createGhost(stage, editor);

  // The recording: one entry per diff the live store emitted.
  const log: Diff[] = [];
  let recording = false;
  stage.onDispose(
    editor.store.listen((d) => {
      if (recording) log.push(d);
    }),
  );

  // `at` diffs of the log are applied to the replay board. Forward applies log[at]; backward applies its inverse.
  let at = 0;
  const scrub = stage.slider('diff', {
    min: 0,
    max: 1,
    step: 1,
    value: 0,
    format: (v) => `${v} / ${log.length}`,
    onInput: (v) => {
      playing = false;
      seek(v);
    },
  });
  const show = () => {
    if (scrub) {
      scrub.input.max = String(Math.max(1, log.length));
      scrub.set(at);
    }
    const last = log[at - 1];
    stage.info(`replay at diff ${at} of ${log.length}${last ? `\nlast applied: ${count(last)}` : ''}`);
    if (stage.preview) stage.say(recording ? `recording: ${log.length} diffs` : `replay: diff ${at} / ${log.length}`);
  };
  function seek(n: number) {
    const target = Math.max(0, Math.min(log.length, Math.round(n)));
    while (at < target) replayStore.applyDiff(log[at++]!, 'remote');
    while (at > target) replayStore.applyDiff(invertDiff(log[--at]!), 'remote');
    show();
  }
  let playing = false;

  const mountains: Pt[] = [[20, 175], [110, 70], [170, 125], [250, 45], [345, 175]];
  const sun: Pt[] = Array.from({ length: 36 }, (_, i) => [455 + Math.cos((i / 35) * Math.PI * 2.1) * 34, 62 + Math.sin((i / 35) * Math.PI * 2.1) * 34]);
  const sketch = async () => {
    recording = false;
    editor.store.loadSnapshot({ document: { store: {} } }, 'remote');
    replayStore.loadSnapshot({ document: { store: {} } }, 'remote');
    log.length = 0;
    at = 0;
    recording = true;
    show();
    editor.setSelection([]);
    editor.setStyle('color', 'violet');
    editor.setStyle('size', 'm');
    editor.setTool('draw');
    await hand.drag(mountains, { ms: 900 });
    editor.setSelection([]);
    editor.setStyle('color', 'orange');
    await hand.drag(sun, { ms: 750 });
    editor.setSelection([]);
    editor.setStyle('color', 'light-blue');
    await hand.drag(wave(540, 9, 5).map(([x, y]) => [x + 25, y + 200] as const), { ms: 1000 });
    editor.setSelection([]);
    editor.setStyle('color', 'yellow');
    editor.setStyle('fill', 'solid');
    editor.setGeoKind('star');
    editor.setTool('geo');
    await hand.drag([[400, 105], [520, 175]], { ms: 500 });
    hand.hide();
    editor.setTool('select');
    editor.setSelection([]);
    recording = false;
    show();
  };
  // Replay from the current position to `to` over about `ms`, one frame at a time.
  const glide = async (to: number, ms: number) => {
    const from = at;
    const steps = Math.max(1, Math.round(ms / 16));
    for (let k = 1; k <= steps; k++) {
      if (!playing) return;
      seek(from + ((to - from) * k) / steps);
      await stage.wait(16);
    }
  };

  let busy = false;
  const take = async () => {
    if (busy) return;
    busy = true;
    try {
      playing = true;
      await sketch();
      await stage.wait(500);
      await glide(log.length, stage.preview ? 3600 : 4200);
      await stage.wait(1200);
      await glide(0, stage.preview ? 1800 : 2200);
      await stage.wait(700);
      if (!stage.preview) await glide(log.length, 2400);
    } finally {
      busy = false;
    }
  };
  stage.button('Replay', {
    onClick: () =>
      stage.play(async () => {
        if (busy || !log.length) return;
        playing = true;
        seek(0);
        await glide(log.length, 4200);
      }),
  });
  stage.button('Draw again', { onClick: () => stage.play(take) });
  stage.play(async () => {
    do await take();
    while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
