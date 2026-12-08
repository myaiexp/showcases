// getScribbles on peer A copied to peer B with setRemoteScribbles
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost, type Pt } from '../../shared/ghost.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick the laser (K) on peer A and drag. The trail is not a record: it never enters either store.' });
  const view = { x: -10, y: -10, w: 660, h: 400 };
  const make = (name: string, watermark: boolean) => {
    const board = stage.own(
      createQuickdraw({ container: stage.pane({ label: name }), theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark }),
    );
    for (const rec of sampleBoard()) board.editor.store.put(rec, 'remote');
    board.editor.setCamera(cameraFor(board.editor, view));
    return board.editor;
  };
  const a = make('peer A', !stage.preview);
  const b = make('peer B', false);
  b.setReadonly(true); // B only watches

  // Laser strokes live in the editor, not the document, so a host copies them itself: once per frame.
  let shown = 0;
  stage.frame(() => {
    const strokes = a.getScribbles(); // [{ points: [{x, y}], opacity }]
    b.setRemoteScribbles(strokes); // page coordinates, so both cameras must agree
    shown = strokes.reduce((n, s) => n + s.points.length, 0);
  });
  stage.every(250, () => {
    stage.say(`A's laser → B's board · ${shown} points mirrored`);
    stage.info(`a.getScribbles()          ${shown} points in ${a.getScribbles().length} stroke(s)\nb.setRemoteScribbles(...)  called every frame\nstore records  A ${a.store.size}, B ${b.store.size}  (unchanged by the laser)`);
  });

  const hand = createGhost(stage, a);
  const around = (cx: number, cy: number, rx: number, ry: number, from: number, to: number): Pt[] =>
    Array.from({ length: 50 }, (_, i) => {
      const t = from + ((to - from) * i) / 49;
      return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry];
    });
  stage.play(async () => {
    a.setTool('laser');
    do {
      await hand.drag(around(75, 155, 100, 70, -2, 4.4), { ms: 1300 });
      await stage.wait(500);
      await hand.drag(around(320, 155, 110, 80, 3.4, 9.7), { ms: 1500 });
      await stage.wait(500);
      await hand.drag([[150, 40], [320, 70], [560, 60]], { ms: 900 });
      await stage.wait(1800);
    } while (stage.preview);
    hand.hide();
  });

  return stage.dispose;
};

export default mount;
