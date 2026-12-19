// Contour atlas: a topographic sheet whose terrain you sculpt; contours, tint and labels follow, at most one rebuild per frame
import { CanvasSpace, Typography } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import { Atlas } from './atlas.ts';
import { legend, ruler, title } from './paper.ts';
import { INK, labelSize, MapLayer, PAPER, SERIF } from './scene.ts';
import { directDrag, startDemo, type Demo } from './script.ts';
import { Tint } from './tint.ts';
import { createUi, type Ui } from './ui.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: PAPER, retina: true, resize: true }));
  const form = space.getForm();
  const preview = stage.preview;

  // Label gaps are cut to the estimated width of each number in the label font.
  let measure: ((t: string) => number) | null = null;
  const textWidth = (t: string): number => {
    if (!measure) {
      form.font(labelSize(preview), '500', 'italic', 1.2, SERIF);
      measure = Typography.textWidthEstimator((c) => form.ctx.measureText(c).width);
    }
    return measure(t) + 2;
  };

  const atlas = new Atlas({ preview, seed: 7, textWidth });
  const tint = new Tint(space);
  stage.onDispose(() => tint.dispose());
  const layer = new MapLayer();
  let ui: Ui | null = null;
  let demo: Demo | null = null;
  let size = '';
  let builtAt = -1e9;
  let hover: { x: number; y: number; until: number } | null = null;

  const relayout = (): void => {
    const key = `${space.width}x${space.height}`;
    if (key === size || space.width < 40 || space.height < 40) return;
    size = key;
    atlas.layout(space.width, space.height);
    ui?.place(atlas.sheet.controls);
  };

  space.add({
    start: relayout,
    resize: relayout,
    action: (type, x, y) => {
      if (preview) return;
      if (type === 'down') {
        if (atlas.press(x, y)) hover = { x, y, until: Infinity };
      } else if (type === 'drag') {
        atlas.moveTo(x, y);
        hover = { x, y, until: Infinity };
      } else if (type === 'up' || type === 'drop') {
        atlas.release();
        // a finger leaves no hover; a mouse keeps its ring while it is over the map
        hover = { x, y, until: performance.now() + 1200 };
      } else if (type === 'move') {
        hover = { x, y, until: performance.now() + 1500 };
      } else if (type === 'out') hover = null;
    },
    animate: (now, ftime) => {
      if (!atlas.sheet) return;
      atlas.tick(Math.min(0.05, ftime / 1000));
      // On their own the sea and the terrain change a dozen times a second; the reader's hand gets every frame.
      const gap = demo?.claimed === false ? 80 : 0;
      if (atlas.dirty && now - builtAt >= gap) {
        builtAt = now;
        if (atlas.rebuild()) tint.paint(atlas);
      }
      layer.draw(form, atlas, tint, preview);
      ruler(form, atlas, preview);
      title(form, atlas, preview);
      legend(form, atlas, tint.ramp);
      if (hover && now < hover.until) {
        const m = atlas.sheet.map;
        if (hover.x > m.x && hover.x < m.x + m.w && hover.y > m.y && hover.y < m.y + m.h) {
          form.strokeOnly(INK, 1).point([hover.x, hover.y], atlas.brushPx, 'circle');
          form.fillOnly(INK).point([hover.x, hover.y], 1.5, 'circle');
        }
      }
    },
  });

  if (preview) {
    space.play();
    demo = startDemo({ stage, atlas, drag: directDrag(stage, atlas) });
    return stage.dispose;
  }

  space.bindMouse().bindTouch().play();
  const ghost = createGhost(stage, space);
  const claim = (): void => {
    if (demo?.claimed) return;
    demo?.claim();
    ghost.still();
    atlas.release();
  };
  demo = startDemo({
    stage,
    atlas,
    drag: (path, ms) => ghost.drag(path, ms),
    onSea: (v) => ui?.setSea(v),
    onReseed: () => ui?.setSea(atlas.sea),
  });
  // The reader's first real touch, press or key ends the opening motion.
  stage.root.addEventListener('pointerdown', (e) => e.isTrusted && claim(), { signal: stage.signal, capture: true });
  ui = createUi(
    stage,
    { sea: atlas.sea },
    {
      onDir: (d) => (atlas.dir = d),
      onSea: (v) => atlas.setSea(v),
      onNew: () => atlas.reseed(1 + Math.floor(Math.random() * 9000)),
      onTouch: claim,
    },
  );
  if (atlas.sheet) ui.place(atlas.sheet.controls);
  return stage.dispose;
};

export default mount;
