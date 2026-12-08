// Two peers over a relay: undo on A removes only the strokes A drew
import { createQuickdraw, type ColorId } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost, type Pt } from '../../shared/ghost.ts';
import { loops, spiral, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const shift = (pts: readonly (readonly [number, number])[], dx: number, dy: number): Pt[] => pts.map(([x, y]) => [x + dx, y + dy]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw on both boards, then press Undo on one peer: only that peer’s own strokes go, on both screens.' });
  const view = { x: 0, y: 0, w: 640, h: 360 };
  const colours: Record<'A' | 'B', ColorId> = { A: 'red', B: 'blue' };

  const peer = (name: 'A' | 'B') => {
    const board = stage.own(
      createQuickdraw({
        container: stage.pane({ label: `peer ${name}` }),
        theme: 'dark',
        grid: 'dots',
        hideUi: stage.preview,
        watermark: !stage.preview && name === 'A',
        styles: { color: colours[name] },
      }),
    );
    board.editor.setCamera(cameraFor(board.editor, view));
    return { board, editor: board.editor, store: board.editor.store, hand: createGhost(stage, board.editor) };
  };
  const A = peer('A');
  const B = peer('B');

  // The whole relay: send what this peer did, apply what the other did as 'remote'.
  // Undo applies its inverse as a 'user' diff, so the removal travels like any edit.
  stage.onDispose(A.store.listen((diff) => B.store.applyDiff(diff, 'remote'), { source: 'user' }));
  stage.onDispose(B.store.listen((diff) => A.store.applyDiff(diff, 'remote'), { source: 'user' }));

  const report = (note: string) => {
    stage.say(note);
    stage.info(
      `peer A  ${A.store.shapes().length} strokes on board, undo stack ${A.store.undos.length}\npeer B  ${B.store.shapes().length} strokes on board, undo stack ${B.store.undos.length}\n${note}`,
    );
  };
  const undo = (p: typeof A, name: string) => {
    if (!p.store.canUndo) return report(`${name} has nothing of its own left to undo`);
    p.store.undo();
    report(`${name} pressed undo: gone from both boards, the other peer's strokes stay`);
  };
  stage.button('Undo on A', { onClick: () => undo(A, 'A') });
  stage.button('Redo on A', { onClick: () => (A.store.redo(), report('A pressed redo')) });
  stage.button('Undo on B', { onClick: () => undo(B, 'B') });
  stage.button('Redo on B', { onClick: () => (B.store.redo(), report('B pressed redo')) });

  stage.play(async () => {
    do {
      A.store.loadSnapshot({ document: { store: {} } }, 'remote');
      B.store.loadSnapshot({ document: { store: {} } }, 'remote');
      for (const p of [A, B]) p.editor.setTool('draw');
      report('A and B both draw');
      await Promise.all([
        A.hand.drag(shift(wave(300, 24, 2), 40, 100), { ms: 1100 }),
        B.hand.drag(shift(loops(300, 40), 280, 230), { ms: 1300 }),
      ]);
      await Promise.all([
        A.hand.drag(shift(spiral(60, 2.5), 140, 280), { ms: 900 }),
        B.hand.drag(shift(wave(200, 18, 2.5), 400, 70), { ms: 900 }),
      ]);
      A.hand.hide();
      B.hand.hide();
      report(`${A.store.shapes().length} strokes everywhere: 2 from A (red), 2 from B (blue)`);
      await stage.wait(1500);
      undo(A, 'A');
      await stage.wait(1400);
      undo(A, 'A');
      await stage.wait(1800);
      A.store.redo();
      report('A pressed redo: its stroke is back on both');
      await stage.wait(2200);
    } while (stage.preview);
    for (const p of [A, B]) p.editor.setTool('draw');
  });

  return stage.dispose;
};

export default mount;
