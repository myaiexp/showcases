// Two boards render one Store: an edit on either shows on both
import { createQuickdraw, Store } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost, type Pt } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw on either board. Both render the same Store.' });

  // One document, two views. Each board gets its own theme, grid and camera; the records are shared.
  const store = new Store();
  const left = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'board A · dark' }),
      store,
      theme: 'dark',
      grid: 'dots',
      hideUi: stage.preview,
      watermark: false,
    }),
  );
  const right = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'board B · light, zoomed in' }),
      store,
      theme: 'light',
      grid: 'lines',
      hideUi: stage.preview,
      watermark: false,
    }),
  );

  // Board B looks at the middle of the page at twice board A's zoom.
  const whole = { x: 0, y: 0, w: 520, h: 360 };
  left.editor.setCamera(cameraFor(left.editor, whole));
  right.editor.setCamera(cameraFor(right.editor, { x: 130, y: 90, w: 260, h: 180 }));

  // Each board's editor sees every change, from either side: count what reaches board B.
  let seen = 0;
  stage.onDispose(
    store.listen(() => {
      seen++;
      stage.info(`store: ${store.size} records · ${seen} diffs seen by both boards`);
    }),
  );

  const hand = createGhost(stage, left.editor);
  const flower = (cx: number, cy: number): Pt[] =>
    Array.from({ length: 121 }, (_, i) => {
      const a = (i / 120) * Math.PI * 2;
      const r = 70 + 34 * Math.sin(a * 5);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });

  stage.play(async () => {
    for (;;) {
      left.editor.clearBoard();
      const { editor } = left;
      editor.setSelection([]);
      editor.setStyle('color', 'violet');
      editor.setTool('draw');
      stage.say('drawn on A, rendered by B');
      await hand.drag(flower(260, 170), { ms: 1500, pointerType: 'pen', pressure: (t) => 0.4 + 0.4 * Math.sin(t * 20) });
      editor.setStyle('color', 'green');
      await hand.drag(
        [
          [260, 240],
          [256, 300],
          [262, 350],
        ],
        { ms: 400 },
      );
      editor.setStyle('color', 'orange');
      editor.setGeoKind('ellipse');
      editor.setStyle('fill', 'solid');
      editor.setTool('geo');
      await hand.drag(
        [
          [240, 150],
          [280, 190],
        ],
        { ms: 350 },
      );
      editor.setSelection([]);
      stage.say('moved on A: B follows the record update');
      editor.setTool('select');
      await hand.drag(
        [
          [260, 170],
          [200, 120],
          [260, 170],
        ],
        { ms: 900 },
      );
      hand.hide();
      await stage.wait(1800);
    }
  });

  return stage.dispose;
};

export default mount;
