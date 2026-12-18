// Transit map: a seeded metro diagram you tap to route across, with a train that rides your journey
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { createTransit, type Transit } from './map.ts';
import { GROUND } from './names.ts';
import { createPicker } from './picker.ts';
import { playPreview } from './script.ts';
import { createUi } from './ui.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true, background: GROUND });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);

  let tm: Transit | null = null;
  const ui = createUi(stage, stage.preview ? null : { newCity: () => tm?.newCity(), clear: () => tm?.clear() });
  // Labels are measured with the canvas, so the map is drawn once Inter is loaded.
  void loadFonts().then(() =>
    stage.disposed
      ? undefined
      : stage.run(() => {
          const map = createTransit(scope, { seed: 7, onStatus: (s) => ui.set(s) });
          tm = map;
          scope.view.onFrame = (e: { delta: number }) => map.step(Math.min(e.delta, 0.05));
          let used = -1;
          stage.onResize((size) => map.layout(size, (used = ui.height())));
          // The bar's style or font can land after the first layout: lay out again if its height differs.
          const settle = (): void => {
            const now = ui.height();
            if (now === used) return;
            used = now;
            map.relayout(now);
          };
          ui.onHeight(settle);
          stage.after(80, settle);
          void document.fonts.ready.then(() => (stage.disposed ? undefined : stage.run(settle)));
          if (stage.preview) playPreview(stage, map);
          else createPicker(scope, map, stage.canvas);
        }),
  );
  return stage.dispose;
};

export default mount;
