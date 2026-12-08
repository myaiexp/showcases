// Two boards synced over a BroadcastChannel, across browser tabs too
import { createQuickdraw, type Diff, type Snapshot } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, spiral, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

type Message = { t: 'diff'; diff: Diff } | { t: 'hello' } | { t: 'snap'; snap: Snapshot };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Open this page in a second browser tab: draw there and it appears here, and the other way round.' });
  // Full view: one fixed name, so other tabs of this page join. A card gets a private one.
  const channelName = stage.preview ? `qd-card-${Math.random().toString(36).slice(2)}` : 'showcases-quickdraw-two-tabs';
  const view = { x: 0, y: 0, w: 640, h: 360 };
  const stats = { A: { sent: 0, received: 0 }, B: { sent: 0, received: 0 } };
  const report = () => {
    stage.info(
      (['A', 'B'] as const)
        .map((p) => `peer ${p}   sent ${stats[p].sent}   received ${stats[p].received}`)
        .join('\n') + `\nchannel '${channelName}'`,
    );
  };

  const peer = (name: 'A' | 'B') => {
    const board = stage.own(
      createQuickdraw({
        container: stage.pane({ label: `peer ${name}` }),
        theme: 'dark',
        grid: 'dots',
        hideUi: stage.preview,
        watermark: !stage.preview && name === 'A',
      }),
    );
    const { editor } = board;
    const { store } = editor;
    editor.setCamera(cameraFor(editor, view));

    const channel = new BroadcastChannel(channelName); // never delivers to itself
    stage.onDispose(() => channel.close());
    const send = (msg: Message) => {
      channel.postMessage(JSON.stringify(msg));
      stats[name].sent++;
    };

    // Send what this peer did, and only that: the 'user' filter keeps remote changes from echoing back.
    stage.onDispose(store.listen((diff) => send({ t: 'diff', diff }), { source: 'user' }));

    let caughtUp = false;
    channel.onmessage = (e: MessageEvent<string>) => {
      const msg = JSON.parse(e.data) as Message;
      stats[name].received++;
      if (msg.t === 'diff') {
        caughtUp = true;
        store.applyDiff(msg.diff, 'remote'); // 'remote' keeps it out of this peer's undo stack
      } else if (msg.t === 'hello') {
        if (store.size) send({ t: 'snap', snap: store.getSnapshot() }); // a newcomer asks; whoever has a drawing answers
      } else if (msg.t === 'snap' && !caughtUp && !store.size) {
        caughtUp = true;
        store.loadSnapshot(msg.snap, 'remote');
        editor.fitContent();
      }
      report();
    };
    send({ t: 'hello' });
    return board;
  };

  const a = peer('A');
  peer('B');
  report();
  const hand = createGhost(stage, a.editor);

  if (!stage.preview) {
    stage.say('Both boards are live: draw on either.');
    stage.play(async () => {
      await stage.wait(500); // give another tab the chance to answer 'hello' with its drawing
      if (a.editor.store.size) return;
      a.editor.setTool('draw');
      await hand.drag(wave(300, 20, 2).map(([x, y]) => [x + 120, y + 100] as const), { ms: 1000 });
      hand.hide();
    });
    return stage.dispose;
  }

  stage.play(async () => {
    for (;;) {
      a.editor.clearBoard();
      a.editor.setTool('draw');
      stage.say('draw on A; the diff crosses the channel');
      await hand.drag(wave(420, 30, 2.5).map(([x, y]) => [x + 100, y + 80] as const), { ms: 1200 });
      await hand.drag(spiral(70, 2.5).map(([x, y]) => [x + 490, y + 220] as const), { ms: 1000 });
      await hand.drag(loops(360, 40).map(([x, y]) => [x + 60, y + 280] as const), { ms: 1100 });
      hand.hide();
      stage.say(`A sent ${stats.A.sent}, B received ${stats.B.received}`);
      await stage.wait(2600);
    }
  });

  return stage.dispose;
};

export default mount;
