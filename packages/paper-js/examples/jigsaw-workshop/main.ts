// Jigsaw workshop: a vector landscape rasterized and cut into pieces you drag home
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { SCENE_H, SCENE_W } from './art.ts';
import { createGame, type Game } from './play.ts';
import { playPreview } from './script.ts';
import { createUi, type Ui } from './ui.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true, scene: [SCENE_W, SCENE_H] });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);

  let ui: Ui | null = null;
  let game!: Game;
  if (!stage.preview) {
    stage.canvas.style.cursor = 'grab';
    ui = createUi(stage, 24, {
      count: (n) => game.setCount(n),
      picture: () => game.newPicture(),
      shuffle: () => game.shuffle(),
    });
  }
  game = createGame(scope, {
    count: stage.preview ? 12 : 24,
    preview: stage.preview,
    inset: () => ui?.height() ?? 0,
    onChange: (done, total) => ui?.update(done, total),
  });
  if (stage.preview) playPreview(stage, scope, game);
  else {
    // The readout's face loads late and can change the bar's height: lay out again when it has.
    void loadFonts().then(() => {
      if (!stage.disposed) stage.run(() => game.layout());
    });
  }
  stage.onResize(() => game.layout());
  return stage.dispose;
};

export default mount;
