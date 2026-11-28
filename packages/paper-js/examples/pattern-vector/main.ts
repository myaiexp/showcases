// Pattern: any item can be a tile, and editing the item changes every colour that uses it
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The tile is a group of a ring and a dot. The pattern holds the group itself, so rotating it updates the fill of the shapes.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Color, PatternDefinition } = paper;

  const ring = new Path.Circle({ center: [30, 30], radius: 22, strokeColor: new Color('#ffb36b'), strokeWidth: 5 });
  const dot = new Path.Star({ center: [30, 30], points: 4, radius1: 5, radius2: 16, fillColor: new Color('#7cf0c5') });
  const group = new Group({ children: [new Path.Rectangle({ point: [0, 0], size: [60, 60], fillColor: new Color('#1d2233') }), ring, dot] });
  const pattern = new PatternDefinition(group, { tile: [0, 0, 60, 60] });
  const plate = new Path.Rectangle({ point: [60, 50], size: [440, 300], radius: 40, fillColor: new Color(pattern) });
  plate.strokeColor = new Color('white');
  plate.strokeWidth = 3;
  scope.view.onFrame = (event: { time: number }) => {
    dot.rotate(2);
    ring.strokeColor = new Color({ hue: 30 + Math.sin(event.time) * 30, saturation: 0.65, brightness: 1 });
  };
  return stage.dispose;
};

export default mount;
