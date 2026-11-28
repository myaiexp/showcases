// Tween easing: the same move with eight easing types, side by side
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Same distance, same duration: only the easing differs (linear, easeInQuad, easeOutQuad, easeInOutCubic, easeOutExpo, easeInOutSine, easeInCirc, easeOutCirc).' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const easings = ['linear', 'easeInQuad', 'easeOutQuad', 'easeInOutCubic', 'easeOutExpo', 'easeInOutSine', 'easeInCirc', 'easeOutCirc'];
  const dots = easings.map((name, i) => {
    const y = 30 + i * 48;
    new Path.Line({ from: [50, y], to: [510, y], strokeColor: '#2a3342', strokeWidth: 2 });
    return new Path.Circle({ center: [50, y], radius: 13, fillColor: new Color({ hue: 180 + i * 22, saturation: 0.7, brightness: 1 }) });
  });

  let toRight = true;
  const run = (): void => {
    dots.forEach((dot, i) => {
      dot.tween({ position: new paper.Point(toRight ? 50 : 510, dot.position.y) }, { position: new paper.Point(toRight ? 510 : 50, dot.position.y) }, { duration: 1500, easing: easings[i]! });
    });
    toRight = !toRight;
  };
  // The first run sets the tweens' start from the current position, so seed the lane ends.
  dots.forEach((d) => (d.position = new paper.Point(50, d.position.y)));
  run();
  stage.every(2200, run);
  return stage.dispose;
};

export default mount;
