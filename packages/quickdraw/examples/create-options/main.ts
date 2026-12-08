// Every createQuickdraw option, applied by rebuilding the board over one store
import { GRID_IDS, Store, createQuickdraw, type CreateQuickdrawOptions, type GridId, type QuickdrawInstance, type ThemeId } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

interface Opts {
  theme: ThemeId;
  grid: GridId;
  readonly: boolean;
  hideUi: boolean;
  themeToggle: boolean;
  gridControl: boolean;
  watermark: boolean;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Open the ⋮ menu to see themeToggle and gridControl take effect. The drawing survives every rebuild: it lives in the store.',
  });
  const container = stage.pane();
  const store = new Store(); // the document, shared by every board built below
  for (const rec of sampleBoard()) store.put(rec, 'remote');

  const opts: Opts = { theme: 'dark', grid: 'dots', readonly: false, hideUi: stage.preview, themeToggle: true, gridControl: true, watermark: false };
  let board: QuickdrawInstance | undefined;

  const build = () => {
    const options: CreateQuickdrawOptions = {
      container,
      store, // same document, new board
      ...opts,
    };
    // keep the camera across rebuilds with the `camera` option
    if (board) options.camera = { ...board.editor.camera };
    if (board) stage.forget(board).destroy();
    board = stage.own(createQuickdraw(options));
    if (!options.camera) board.editor.setCamera(cameraFor(board.editor, { x: 0, y: 0, w: 640, h: 380 }));
    stage.info(
      'createQuickdraw({\n' +
        Object.entries(opts).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join('\n') +
        `\n  store, camera\n})   // ${store.size} records in the store`,
    );
  };
  build();

  const set = <K extends keyof Opts>(key: K, value: Opts[K]) => {
    opts[key] = value;
    build();
  };
  stage.select<ThemeId>('theme', { options: [{ value: 'dark', label: 'dark' }, { value: 'light', label: 'light' }], value: opts.theme, onChange: (v) => set('theme', v) });
  stage.select<GridId>('grid', { options: GRID_IDS.map((g) => ({ value: g, label: g })), value: opts.grid, onChange: (v) => set('grid', v) });
  for (const key of ['readonly', 'hideUi', 'themeToggle', 'gridControl', 'watermark'] as const) {
    stage.toggle(key, { checked: opts[key], onChange: (v) => set(key, v) });
  }

  if (stage.preview) {
    // A card cycles a few option sets and says which one is live.
    const sets: Partial<Opts>[] = [
      { theme: 'dark', grid: 'dots' },
      { theme: 'light', grid: 'lines' },
      { theme: 'dark', grid: 'iso' },
      { theme: 'light', grid: 'crosses', readonly: true },
      { theme: 'dark', grid: 'ruled', readonly: false },
    ];
    stage.every(3600, (i) => {
      const next = sets[i % sets.length]!;
      Object.assign(opts, next);
      build();
      stage.say(`theme: '${opts.theme}', grid: '${opts.grid}', readonly: ${opts.readonly}`);
    });
    stage.say(`theme: '${opts.theme}', grid: '${opts.grid}', readonly: ${opts.readonly}`);
  }

  return stage.dispose;
};

export default mount;
