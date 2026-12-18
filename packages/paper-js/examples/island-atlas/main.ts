// Island atlas: a generated old sea chart; drag across it to plot a route and read its length in leagues
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { createAtlas } from './atlas.ts';
import { SCENE_H, SCENE_W } from './island.ts';
import { playPreview } from './script.ts';
import { createUi, download, type Ui } from './ui.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true, scene: [SCENE_W, SCENE_H], background: '#3a5a72' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);

  const atlas = createAtlas(scope, (fn) => void stage.after(45, fn));
  let ui: Ui | null = null;
  if (!stage.preview) {
    stage.canvas.style.cursor = 'crosshair';
    ui = createUi(stage, {
      island: () => atlas.newIsland(),
      clear: () => atlas.clearRoutes(),
      save: () => download(stage, atlas.exportSvg(), 'island-atlas.svg'),
    });
  }
  atlas.newIsland();
  stage.onResize((size) => atlas.layout(size, ui?.height() ?? 0));
  // Text is measured with the canvas: names and the cartouche wait for the faces.
  void loadFonts().then(() => {
    if (stage.disposed) return;
    stage.run(() => {
      atlas.fontsReady();
      atlas.layout({ width: stage.width, height: stage.height }, ui?.height() ?? 0);
    });
  });
  if (stage.preview) playPreview(stage, scope, atlas);
  return stage.dispose;
};

export default mount;
