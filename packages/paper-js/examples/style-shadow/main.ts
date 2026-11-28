// Style: shadowColor, shadowBlur and shadowOffset on items, with a light that circles them
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Shadows are set per item (shadowColor, shadowBlur, shadowOffset) and drawn in view pixels, so they keep their size when the view zooms.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const cards = [
    new Path.Rectangle({ center: [140, 200], size: [130, 170], radius: 18, fillColor: new Color('#f4f1ea') }),
    new Path.Circle({ center: [280, 200], radius: 76, fillColor: new Color('#ff8a6b') }),
    new Path.Star({ center: [430, 200], points: 5, radius1: 44, radius2: 88, fillColor: new Color('#8be0c9') }),
  ];
  let blur = 24;
  let reach = 22;
  scope.view.onFrame = (event: { time: number }) => {
    const dir = new Point({ length: reach, angle: event.time * 50 });
    for (const c of cards) {
      c.shadowColor = new Color(0, 0, 0, 0.75);
      c.shadowBlur = blur;
      c.shadowOffset = dir;
    }
  };
  slider(stage, 'blur', 0, 60, 1, blur, (v) => (blur = v));
  slider(stage, 'offset', 0, 50, 1, reach, (v) => (reach = v));
  return stage.dispose;
};

export default mount;
