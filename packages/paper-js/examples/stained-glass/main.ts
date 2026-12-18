// Stained glass: slice an arched window with a glass cutter; the sun drifts across the panes
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createGlass } from './glass.ts';
import { createCutter } from './input.ts';
import { createSun } from './light.ts';
import { playPreview } from './script.ts';
import { createUi, type Ui } from './ui.ts';
import { SCENE_H, SCENE_W, frameRing, paintWall } from './window.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true, scene: [SCENE_W, SCENE_H], background: '#1e1b1f' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  stage.canvas.style.touchAction = 'none';

  let ui: Ui | null = null;
  const wall = new paper.Group({ locked: true, buffered: true });
  const glass = createGlass(
    () => ui?.update(glass.canUndo),
    () => ui?.notice('The window is full: undo or reset.'),
  );
  const frame = frameRing(glass.arch);
  frame.insertAbove(glass.group);
  const sun = createSun(glass.arch, glass.arch.bounds);
  createCutter(scope, glass);

  if (!stage.preview) {
    stage.canvas.style.cursor = 'crosshair';
    ui = createUi(stage, { undo: () => glass.undo(), reset: () => glass.reset() });
  } else playPreview(stage, scope, glass);

  let t = 0;
  sun.drift(0);
  scope.view.onFrame = (e: { delta: number }) => {
    t += e.delta;
    sun.drift(t);
  };
  stage.onResize(() => paintWall(wall, scope.view.bounds));
  return stage.dispose;
};

export default mount;
