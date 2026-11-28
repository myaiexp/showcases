// Transforms together: clones of one shape rotated, scaled and recolored into a rosette
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Twenty clones of one rounded square, each rotated further around the center and scaled a little smaller.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Point, Color } = paper;

  const center = new Point(280, 200);
  let twist = 11;
  const seed = new Path.Rectangle({ point: [200, 40], size: [160, 52], radius: 20, insert: false });
  const live = new Group();

  const build = (extra: number): void => {
    live.removeChildren();
    for (let i = 0; i < 20; i++) {
      const copy = seed.clone({ insert: false }) as paper.Path;
      copy.rotate(i * (twist + extra), center);
      copy.scale(1 - i * 0.03, center);
      copy.strokeWidth = 3;
      copy.strokeColor = new Color({ hue: 180 + i * 9, saturation: 0.7, brightness: 1 });
      copy.fillColor = new Color({ hue: 180 + i * 9, saturation: 0.7, brightness: 1, alpha: 0.12 });
      live.addChild(copy);
    }
  };
  build(0);
  scope.view.onFrame = (event: { time: number }) => build(Math.sin(event.time * 0.6) * 4);
  slider(stage, 'twist', 2, 30, 0.5, twist, (v) => (twist = v), (v) => `${v}°`);
  return stage.dispose;
};

export default mount;
