// Pattern: tile sets the repeated rectangle and spacing the gap between tiles
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'pattern.tile crops the item (here to its middle), pattern.spacing adds gaps, and both can change while the fill is shown.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, PatternDefinition } = paper;

  const art = new Path.Star({ center: [40, 40], points: 6, radius1: 20, radius2: 40, fillColor: new Color('#ff8fb1'), strokeColor: new Color('white'), strokeWidth: 3 });
  const pattern = new PatternDefinition(art, { tile: [0, 0, 80, 80], spacing: [10, 10] });
  new Path.Rectangle({ point: [50, 50], size: [460, 300], radius: 24, fillColor: new Color(pattern) });
  let crop = 80;
  let gap = 10;
  const apply = (): void => {
    pattern.tile = new paper.Rectangle(40 - crop / 2, 40 - crop / 2, crop, crop);
    pattern.spacing = new paper.Size(gap, gap);
  };
  scope.view.onFrame = (event: { time: number }) => {
    if (stage.preview) {
      gap = 14 + Math.sin(event.time * 1.5) * 14;
      crop = 62 + Math.sin(event.time * 0.9) * 14;
      apply();
    }
  };
  slider(stage, 'tile size', 30, 100, 1, crop, (v) => ((crop = v), apply()));
  slider(stage, 'spacing', 0, 40, 1, gap, (v) => ((gap = v), apply()));
  return stage.dispose;
};

export default mount;
