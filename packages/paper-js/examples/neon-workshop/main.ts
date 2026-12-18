// Neon workshop: draw glass tubes on a brick wall and switch the sign on
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createDrawTool, type Pen } from './draw.ts';
import { createRig } from './rig.ts';
import { playPreview } from './script.ts';
import { buildSign, SCENE_H, SCENE_W, SIGN_BOTTOM, SIGN_TOP, SIGN_W } from './sign.ts';
import { createUi, type Ui } from './ui.ts';
import { createWall } from './wall.ts';
import './style.css';

/** Fits the sign into the free area above the control bar: as large as fits, centred vertically. */
function fitSign(view: paper.View, bar: number): void {
  const { width, height } = view.viewSize;
  const free = height - bar;
  const z = Math.min(1.6, (width * 0.9) / SIGN_W, (free - 16) / (SIGN_BOTTOM - SIGN_TOP));
  if (!(z > 0)) return;
  view.zoom = z;
  view.center = new paper.Point(SCENE_W / 2, (SIGN_TOP + SIGN_BOTTOM) / 2 + bar / (2 * z));
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true, scene: [SCENE_W, SCENE_H] });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);

  // The wall is created first so it sits under every tube layer.
  const wall = createWall();
  const rig = createRig(stage.preview ? 10 : 26);
  const pen: Pen = { color: 0 };
  let ui: Ui | null = null;
  const drawn = (): void => ui?.drawn();
  createDrawTool(rig, pen, drawn);
  if (!stage.preview) {
    stage.canvas.style.cursor = 'crosshair';
    ui = createUi(stage, pen.color, {
      power: (on) => rig.power(on),
      color: (i) => (pen.color = i),
      undo: () => rig.undo(),
      clear: () => rig.clear(),
    });
    rig.listen(() => ui?.update({ lit: rig.lit, count: rig.count }));
  }

  buildSign(rig);
  rig.power(true);
  scope.view.onFrame = (event: { delta: number }) => rig.update(event.delta);
  if (stage.preview) playPreview(stage, scope, rig, pen);

  stage.onResize(() => {
    if (ui) fitSign(scope.view, ui.height());
    wall.layout(scope.view.bounds);
  });
  return stage.dispose;
};

export default mount;
