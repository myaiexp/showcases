// The styles option: three boards with different pens draw the same gestures
import { createQuickdraw, type Styles } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost, type Pt } from '../../shared/ghost.ts';
import { loops } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

// The same two gestures on every board: a box, then a squiggle under it.
const box: Pt[] = [[0, 0], [200, 140]];
const squiggle: Pt[] = loops(200, 40, 3, 90).map(([x, y]) => [x, y + 230] as const);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Each board starts with its own pen. Pick a tool and draw: the toolbar shows the style it was given.',
  });

  const options: Partial<Styles>[] = [
    { color: 'red', size: 's', dash: 'solid', fill: 'none' },
    { color: 'green', size: 'xl', dash: 'dashed', fill: 'semi' },
    { color: 'violet', size: 'l', dash: 'dotted', fill: 'pattern', font: 'serif' },
  ];

  const boards = options.map((styles) => {
    const board = stage.own(
      createQuickdraw({
        container: stage.pane({ label: `${styles.color}` }),
        theme: 'dark',
        grid: 'dots',
        styles, // the pen the board starts with
        hideUi: stage.preview,
        watermark: false,
      }),
    );
    board.editor.setCamera(cameraFor(board.editor, { x: -10, y: -20, w: 220, h: 340 }));
    return { board, hand: createGhost(stage, board.editor) };
  });
  stage.info(options.map((s) => `styles: ${JSON.stringify(s)}`).join('\n'));

  // Nothing here calls setStyle: the drawings differ only because of the option.
  const take = async ({ board, hand }: (typeof boards)[number]) => {
    const { editor } = board;
    editor.clearBoard();
    editor.setGeoKind('rectangle');
    editor.setTool('geo');
    await hand.drag(box, { ms: 700 });
    editor.setTool('draw');
    await hand.drag(squiggle, { ms: 1200 });
    hand.hide();
  };

  stage.play(async () => {
    do {
      stage.say('same gestures, three `styles` options');
      await Promise.all(boards.map(take));
      await stage.wait(2400);
    } while (stage.preview);
    for (const { board } of boards) board.editor.setTool('draw');
  });

  return stage.dispose;
};

export default mount;
