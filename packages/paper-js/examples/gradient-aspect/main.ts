// Gradient: Color#aspect squashes a radial gradient into an ellipse across its axis
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'aspect is the radius across the origin-to-destination line as a factor of the radius along it: 1 is round, 0.3 a flat ellipse.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const centre = new Point(280, 200);
  const sky = new Path.Rectangle({ center: centre, size: [480, 320], radius: 20 });
  const stops = [['#fff1b8', 0], ['#ff7eb3', 0.4], ['#4b2a8f', 0.8], ['#10142b', 1]];
  let aspect = 0.35;
  let angle = 0;
  const paint = (): void => {
    const edge = centre.add(new Point({ length: 230, angle }));
    sky.fillColor = new Color({ gradient: { stops, radial: true }, origin: centre, destination: edge });
    sky.fillColor.aspect = aspect;
  };
  paint();
  scope.view.onFrame = (event: { time: number }) => {
    if (stage.preview) {
      aspect = 0.5 + Math.sin(event.time * 1.5) * 0.35;
      angle = event.time * 20;
    }
    paint();
  };
  slider(stage, 'aspect', 0.1, 2, 0.05, aspect, (v) => (aspect = v));
  slider(stage, 'axis angle', 0, 180, 1, 0, (v) => (angle = v), (v) => `${v}°`);
  return stage.dispose;
};

export default mount;
