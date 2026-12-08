// The smallest board: createQuickdraw with a container and a dot grid
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'That is the whole setup. Draw, or open the toolbar and try the shapes.' });

  // The call this example is about. `hideUi` and `watermark` only tidy the 200px card.
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      grid: 'dots',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  const hand = createGhost(stage, editor);

  stage.play(async () => {
    do {
      editor.clearBoard();
      editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 360 }));
      stage.say('createQuickdraw({ container, grid: "dots" })');
      editor.setTool('draw'); // the board opens on the pen
      await hand.drag(
        wave(520, 36, 2.5).map(([x, y]) => [x + 60, y + 90] as const),
        { ms: 1400 },
      );
      stage.say('the same board takes shapes too');
      editor.setGeoKind('rectangle');
      editor.setTool('geo');
      await hand.drag(
        [
          [140, 190],
          [500, 330],
        ],
        { ms: 800 },
      );
      hand.hide();
      editor.setTool(stage.preview ? 'select' : 'draw');
      await stage.wait(2400);
    } while (stage.preview); // a card loops; the full view plays once, then the board is yours
  });

  return stage.dispose;
};

export default mount;
