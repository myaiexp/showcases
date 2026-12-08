// store.listen with and without { source: "user" }: one send versus an echo
import { createQuickdraw, type Diff, type Store } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

type Mode = 'user' | 'all';
const CAP = 240; // forwarding stops here; without a cap an unfiltered pair never stops

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch the listener and draw. A stroke is many small diffs; with the filter every diff is sent once, without it each one bounces between the boards.' });
  const view = { x: 0, y: 0, w: 640, h: 360 };
  const boards = (['A', 'B'] as const).map((name) =>
    stage.own(
      createQuickdraw({ container: stage.pane({ label: `peer ${name}` }), theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview && name === 'A' }),
    ),
  );
  const [a, b] = boards as [(typeof boards)[0], (typeof boards)[0]];
  for (const { editor } of boards) editor.setCamera(cameraFor(editor, view));
  const hand = createGhost(stage, a.editor);

  let mode: Mode = 'user';
  let edits = 0; // diffs the people made
  let messages = 0; // diffs the wire carried
  let epoch = 0; // bumped between scripted takes, so messages still in flight are dropped
  const unlisten: (() => void)[] = [];

  const report = () => {
    const capped = messages >= CAP;
    stage.say(`${edits} edits made → ${messages} messages${capped ? ' (cap, it would go on)' : ''}`);
    stage.info(
      `store.listen(send, ${mode === 'user' ? "{ source: 'user' }" : '/* no filter */'})\n` +
        `edits made by people  ${edits}\nmessages on the wire  ${messages}${capped ? `  (stopped at the cap of ${CAP}; it would never stop)` : ''}`,
    );
  };

  // The wire delivers a copy after a short delay, applied as 'remote' like any peer's diff.
  const wire = (to: Store, diff: Diff) => {
    if (messages >= CAP) return;
    messages++;
    report();
    const sent = epoch;
    stage.after(60, () => sent === epoch && to.applyDiff(JSON.parse(JSON.stringify(diff)), 'remote'));
  };
  const connect = () => {
    for (const off of unlisten.splice(0)) off();
    // The filter is the whole difference: 'user' means "only what this client did".
    const opts = mode === 'user' ? { source: 'user' as const } : undefined;
    unlisten.push(
      a.editor.store.listen((d) => wire(b.editor.store, d), opts),
      b.editor.store.listen((d) => wire(a.editor.store, d), opts),
      // not part of the sync: counts the edits people make
      a.editor.store.listen(() => (edits++, report()), { source: 'user' }),
      b.editor.store.listen(() => (edits++, report()), { source: 'user' }),
    );
  };
  const reset = () => {
    edits = 0;
    messages = 0;
    report();
  };
  stage.onDispose(() => unlisten.splice(0).forEach((off) => off()));
  connect();
  report();

  const picker = stage.select<Mode>('listener', {
    options: [
      { value: 'user', label: "{ source: 'user' }" },
      { value: 'all', label: 'no filter' },
    ],
    value: mode,
    onChange: (m) => {
      mode = m;
      connect();
      reset();
    },
  });
  stage.button('Reset counts', { onClick: reset });

  const stroke = loops(380, 44, 4, 60).map(([x, y]) => [x + 130, y + 190] as const);
  stage.play(async () => {
    a.editor.setTool('draw');
    do {
      for (const m of ['user', 'all'] as const) {
        mode = m;
        picker?.set(m);
        for (const off of unlisten.splice(0)) off(); // disconnected while the boards are wiped
        epoch++;
        for (const { editor } of boards) editor.clearBoard();
        await stage.wait(900);
        connect();
        reset();
        await hand.drag(stroke, { ms: 1200 });
        await stage.wait(2600);
        report();
        await stage.wait(1600);
      }
    } while (stage.preview);
    hand.hide();
  });

  return stage.dispose;
};

export default mount;
