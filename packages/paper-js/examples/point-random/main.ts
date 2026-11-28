// Point.random() and Size.random(): a size times a random point gives a random position
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Each burst is new Point(560, 400).multiply(Point.random()); sizes use Size.random().' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Size, Group, Color } = paper;

  const layer = new Group();
  const burst = (): void => {
    layer.removeChildren();
    for (let i = 0; i < 36; i++) {
      const at = new Point(520, 360).multiply(Point.random()).add(20);
      const size = new Size(30, 30).multiply(Size.random()).add(8);
      const shape = i % 2 ? new Path.Ellipse({ center: at, size }) : new Path.Rectangle({ point: at.subtract(size.divide(2)), size, radius: 4 });
      shape.fillColor = new Color({ hue: Math.random() * 120 + 170, saturation: 0.7, brightness: 1 });
      shape.opacity = 0.8;
      shape.applyMatrix = false;
      // Pop each shape in from nothing, staggered.
      shape.tween({ scaling: 0.01 }, { scaling: 1 }, { duration: 400 + i * 8, easing: 'easeOutCubic' });
    }
  };
  burst();
  stage.every(2600, burst);
  button(stage, 'Again', burst);
  return stage.dispose;
};

export default mount;
