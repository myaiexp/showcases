// Tween#then: a three-step sequence where each tween starts when the last ends
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Right, then down, then back home: each tween calls the next from then().' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point, Group } = paper;

  const trail = new Group();
  const ball = new Path.Circle({ center: [90, 90], radius: 24, fillColor: '#ffc857' });
  const leg = (to: paper.Point, hue: number, easing: string, next: () => void): void => {
    ball.tweenTo({ position: to, fillColor: new Color({ hue, saturation: 0.75, brightness: 1 }) }, { duration: 900, easing }).then(next);
  };
  const drop = (): void => {
    const mark = new Path.Circle({ center: ball.position, radius: 5, fillColor: new Color({ hue: ball.fillColor!.hue, saturation: 0.8, brightness: 1 }) });
    mark.opacity = 0.6;
    trail.addChild(mark);
  };

  const sequence = (): void => {
    trail.removeChildren();
    ball.position = new Point(90, 90);
    ball.fillColor = new Color({ hue: 40, saturation: 0.75, brightness: 1 });
    leg(new Point(470, 90), 180, 'easeOutQuad', () =>
      leg(new Point(470, 310), 290, 'easeInOutSine', () =>
        leg(new Point(90, 90), 40, 'easeInOutCubic', () => stage.after(500, sequence))));
  };
  sequence();
  scope.view.onFrame = (event: { count: number }) => {
    if (event.count % 3 === 0) drop();
  };
  return stage.dispose;
};

export default mount;
