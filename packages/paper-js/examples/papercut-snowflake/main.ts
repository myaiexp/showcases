// Papercut snowflake: cut a folded wedge of paper, then unfold twelve mirrored copies into a flake
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { createCutter } from './cutting.ts';
import { createFlake, type Flake } from './flake.ts';
import { runCard } from './script.ts';
import { paperTexture } from './texture.ts';
import { buildUi, PAPERS, type Ui } from './ui.ts';
import { computeLayout } from './layout.ts';
import { createWedge } from './wedge.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true, background: '#0b1f36' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const view = scope.view;
  const { preview } = stage;

  const fx = new paper.Group();
  let ui: Ui | null = null;
  let flake: Flake | null = null;
  const wedge = createWedge(fx, PAPERS[0].hex, () => {
    flake?.setShape(wedge.item);
    ui?.refresh();
  }, preview, preview ? 'arc' : 'point');
  const open = createFlake(stage, wedge, () => {
    cutter.enabled = open.state === 'folded';
    ui?.refresh();
  });
  flake = open;
  fx.bringToFront();

  const cutter = createCutter(wedge, fx, view, (cut) => {
    if (cut) ui?.cut();
    ui?.refresh();
  });
  // Tapping the open flake folds it back up.
  cutter.onBlockedTap = () => open.fold();
  view.onFrame = (e: { delta: number }) => open.spin(e.delta);

  // The felt is painted at the canvas's own pixel size, again a moment after a resize settles.
  let ground: paper.Raster | null = null;
  let cancelPaint = (): void => undefined;
  const paintGround = (): void => {
    ground?.remove();
    ground = new paper.Raster(paperTexture(stage.width, stage.height, Math.min(2, window.devicePixelRatio || 1)));
    ground.fitBounds(view.bounds, true);
    ground.sendToBack();
  };

  let size = { width: stage.width, height: stage.height };
  const relayout = (): void => {
    const room = ui?.reserve() ?? { top: 0, bottom: 0 };
    const l = computeLayout(size.width, size.height, room.top, room.bottom);
    view.zoom = l.zoom;
    view.center = new paper.Point(l.center[0], l.center[1] - l.shift / l.zoom);
    open.layout(l);
    if (!ground) paintGround();
    else ground.fitBounds(view.bounds, true);
  };
  stage.onResize((s) => {
    size = s;
    relayout();
    cancelPaint();
    cancelPaint = stage.after(160, paintGround);
  });

  if (preview) runCard(stage, view, wedge, open);
  else {
    ui = buildUi({ stage, wedge, cutter, flake: open, onMeasure: () => stage.run(relayout) });
    relayout();
    void loadFonts().catch(() => undefined);
  }
  return stage.dispose;
};

export default mount;
