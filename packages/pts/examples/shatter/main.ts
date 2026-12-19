// Shatter: tap a window pane and Voronoi cracks, Path cuts and verlet bodies take it apart
import { CanvasSpace, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import { drawScene } from './draw.ts';
import { Pane } from './pane.ts';
import { createUi } from './ui.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#15171d', retina: true, resize: true }));
  const form = space.getForm();
  const pane = new Pane(stage.preview);

  let power = 1;
  let flash: { at: Pt; age: number } | null = null;
  const strike = (x: number, y: number): boolean => {
    if (!pane.hit(x, y, power)) return false;
    flash = { at: new Pt(x, y), age: 0 };
    return true;
  };

  const layout = (): void => {
    if (space.width > 0 && space.height > 0) pane.resize(space.width, space.height);
  };

  let ui: ReturnType<typeof createUi> | null = null;

  space.add({
    start: layout,
    resize: layout,
    animate: (time, ftime) => {
      if (!pane.layout) return;
      pane.step(ftime);
      if (flash && (flash.age += ftime) > 320) flash = null;
      drawScene(form, pane, time, flash);
      ui?.update(pane.loose.length, pane.intact);
    },
    // down, not up: the glass breaks the moment it is touched
    action: (type, x, y) => {
      if (type === 'down' && pane.layout) strike(x, y);
    },
  });
  space.bindMouse().bindTouch().play();

  if (!stage.preview) {
    ui = createUi(stage, { reglaze: () => pane.reglaze(), hammer: (heavy) => (power = heavy ? 1.7 : 1) });
  }

  // The ghost is the card's only hand, and the full view's until the reader takes over: it taps
  // standing glass and glazes a new pane when little is left, the same paths a reader uses.
  const ghost = createGhost(stage, space);
  stage.play(async () => {
    await stage.wait(stage.preview ? 700 : 1100);
    while (!stage.disposed) {
      if (!ghost.user) {
        if (pane.intact < 0.2 || pane.taps >= 8) {
          await stage.wait(1400);
          if (!ghost.user) pane.reglaze();
          await stage.wait(1200);
        } else {
          const at = pane.pick();
          if (at) await ghost.tap(at.x, at.y);
        }
      }
      await stage.wait(stage.preview ? 1500 : 2200);
    }
  });

  return stage.dispose;
};

export default mount;
