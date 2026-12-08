// A scripted hand sketches a flow diagram with the real tools
import { createQuickdraw, type ColorId, type FillId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Grab the toolbar any time: the board is yours between takes.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'dots',
      hideUi: stage.preview, // a 200px card has no room for the toolbar
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  const { store } = editor;
  const hand = createGhost(stage, editor);

  // The selection after a geo or arrow drag is the shape just made (the tool hands back to select).
  const made = (): ShapeRecord => store.get([...editor.selection][0]!) as ShapeRecord;

  // With a selection, setStyle restyles the selected shapes; without one it sets the pen.
  // So drop the last shape's selection before picking the next colour.
  const pen = (color: ColorId, fill: FillId = 'semi') => {
    editor.setSelection([]);
    editor.setStyle('color', color);
    editor.setStyle('fill', fill);
  };

  const box = async (kind: 'rectangle' | 'ellipse' | 'star', color: ColorId, x: number, label: string) => {
    pen(color, kind === 'star' ? 'solid' : 'semi');
    editor.setGeoKind(kind);
    editor.setTool('geo');
    await hand.drag(
      [
        [x, 90],
        [x + 150, 200],
      ],
      { ms: 600 },
    );
    // A geo label is just a prop: the same field double-click editing writes.
    store.update(made().id, { props: { label } });
  };

  const arrow = async (x0: number, x1: number, bend: number) => {
    pen('grey');
    editor.setTool('arrow');
    await hand.drag(
      [
        [x0, 145],
        [x1, 145],
      ],
      { ms: 380 },
    );
    store.update(made().id, { props: { bend } });
  };

  stage.play(async () => {
    for (;;) {
      // Each take starts from a clean board in one undoable step, so history stays coherent.
      editor.clearBoard();
      const historyAtStart = store.undos.length;
      editor.setCamera(cameraFor(editor, { x: -20, y: 0, w: 700, h: 360 }));
      stage.say('geo tool: drag a rectangle, label it');
      await box('rectangle', 'blue', 0, 'idea');
      await arrow(160, 238, -16);
      stage.say('ellipse, then another arrow');
      await box('ellipse', 'violet', 245, 'prototype');
      await arrow(405, 483, 16);
      stage.say('a solid star to finish');
      await box('star', 'yellow', 490, 'ship it');

      stage.say('pen tool: pressure ink from a stylus');
      pen('red');
      editor.setTool('draw');
      await hand.drag(
        loops(330, 30).map(([x, y]) => [x + 40, y + 280] as const),
        { ms: 1600, pointerType: 'pen', pressure: (t) => 0.25 + 0.7 * Math.sin(t * Math.PI) },
      );

      stage.say('highlighter soaks under the arrow path');
      pen('light-green');
      editor.setTool('highlight');
      await hand.drag(
        [
          [10, 225],
          [330, 228],
          [640, 222],
        ],
        { ms: 700 },
      );

      stage.say('laser pointer: a trail that never enters the document');
      editor.setTool('laser');
      const ring = Array.from({ length: 40 }, (_, i) => {
        const a = (i / 39) * Math.PI * 2.2;
        return [565 + Math.cos(a) * 105, 145 + Math.sin(a) * 75] as const;
      });
      await hand.drag(ring, { ms: 1300 });
      hand.hide();
      stage.say(`${store.size} records on the board, ${store.undos.length - historyAtStart} undo steps this take`);
      editor.setTool('select');
      await stage.wait(2600);
    }
  });

  return stage.dispose;
};

export default mount;
