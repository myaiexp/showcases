// setGrid switches the backdrop through all six GRID_IDS
import { createQuickdraw, GRID_IDS, type GridId } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The ⋮ board menu changes the grid too; the select here follows it through editor.on("grid").' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'none',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  for (const rec of sampleBoard()) editor.store.put(rec, 'remote');
  editor.setCamera(cameraFor(editor, { x: -10, y: -10, w: 660, h: 400 }));
  editor.setTool('select');

  const pick = stage.select<GridId>('grid', {
    options: GRID_IDS.map((g) => ({ value: g, label: g })),
    value: editor.grid,
    onChange: (g) => editor.setGrid(g),
  });
  const sync = () => {
    pick?.set(editor.grid);
    stage.info(`editor.grid = '${editor.grid}'   GRID_IDS = [${GRID_IDS.map((g) => `'${g}'`).join(', ')}]`);
  };
  stage.onDispose(editor.on('grid', sync));
  sync();

  stage.play(async () => {
    if (!stage.preview) return;
    for (;;) {
      for (const g of GRID_IDS) {
        editor.setGrid(g);
        stage.say(`setGrid('${g}')`);
        await stage.wait(1300);
      }
    }
  });

  return stage.dispose;
};

export default mount;
