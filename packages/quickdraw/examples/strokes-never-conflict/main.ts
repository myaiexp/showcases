// Two peers draw at once over a slow relay and both boards converge
import { createQuickdraw, type Diff, type Store } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost, type Pt } from '../../shared/ghost.ts';
import { wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const shift = (pts: readonly (readonly [number, number])[], dx: number, dy: number): Pt[] => pts.map(([x, y]) => [x + dx, y + dy]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw on both boards at the same time. Strokes cross each other, nothing is overwritten, and after the delay both agree.' });
  const view = { x: 0, y: 0, w: 640, h: 360 };
  let latency = 300;
  let inFlight = 0;

  const peer = (name: 'A' | 'B', color: 'orange' | 'light-blue') => {
    const board = stage.own(
      createQuickdraw({
        container: stage.pane({ label: `peer ${name}` }),
        theme: 'dark',
        grid: 'dots',
        hideUi: stage.preview,
        watermark: !stage.preview && name === 'A',
        styles: { color, size: 'l' },
      }),
    );
    board.editor.setCamera(cameraFor(board.editor, view));
    return { editor: board.editor, store: board.editor.store, hand: createGhost(stage, board.editor) };
  };
  const A = peer('A', 'orange');
  const B = peer('B', 'light-blue');

  // The relay holds each diff for `latency` ms, then applies it on the other side as 'remote'.
  const relay = (from: Store, to: Store) =>
    from.listen(
      (diff: Diff) => {
        inFlight++;
        stage.after(latency, () => {
          inFlight--;
          to.applyDiff(diff, 'remote');
        });
      },
      { source: 'user' },
    );
  stage.onDispose(relay(A.store, B.store));
  stage.onDispose(relay(B.store, A.store));

  const report = () => {
    const ids = (s: Store) => s.ids().sort().join();
    const same = ids(A.store) === ids(B.store);
    const line = `A ${A.store.size}  ·  B ${B.store.size} records  ·  ${inFlight} in flight  ·  ${same ? 'converged' : 'still catching up'}`;
    stage.say(line);
    stage.info(`${line}\nlatency ${latency} ms each way\nevery stroke is a new record id, so neither side ever overwrites the other`);
  };
  stage.every(100, report);
  stage.slider('latency (ms)', { min: 0, max: 1500, step: 50, value: latency, onInput: (v) => (latency = v) });

  stage.play(async () => {
    do {
      A.store.loadSnapshot({ document: { store: {} } }, 'remote');
      B.store.loadSnapshot({ document: { store: {} } }, 'remote');
      inFlight = 0;
      for (const p of [A, B]) p.editor.setTool('draw');
      // Round 1 crosses in the middle; round 2 runs through the same space again.
      await Promise.all([
        A.hand.drag(shift(wave(520, 70, 1.5), 60, 180), { ms: 1500 }),
        B.hand.drag(shift(wave(520, 70, 1.5).map(([x, y]) => [x, -y] as const), 60, 180), { ms: 1500 }),
      ]);
      await Promise.all([
        A.hand.drag([[100, 40], [540, 330]], { ms: 1100 }),
        B.hand.drag([[540, 40], [100, 330]], { ms: 1100 }),
      ]);
      A.hand.hide();
      B.hand.hide();
      await stage.wait(3200);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
