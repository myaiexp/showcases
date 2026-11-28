// Pattern: the Color's matrix places, scales and rotates the tiles inside the item
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'new Color(pattern, matrix): the shape stays put while its fill turns and scales.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, PatternDefinition, Matrix } = paper;

  const stripe = new Path.Rectangle({ point: [0, 0], size: [40, 40], fillColor: new Color('#232a40') });
  const bar = new Path.Rectangle({ point: [0, 0], size: [40, 14], fillColor: new Color('#ffcf6b') });
  const pattern = new PatternDefinition(new paper.Group([stripe, bar]), { tile: [0, 0, 40, 40] });
  const disc = new Path.Circle({ center: [280, 200], radius: 150, strokeColor: new Color('white'), strokeWidth: 3 });
  let angle = 0;
  let scale = 1;
  const paint = (): void => {
    disc.fillColor = new Color(pattern, new Matrix().rotate(angle, 280, 200).scale(scale, new paper.Point(280, 200)));
  };
  scope.view.onFrame = (event: { time: number }) => {
    if (stage.preview) {
      angle = event.time * 30;
      scale = 1 + Math.sin(event.time) * 0.5;
    }
    paint();
  };
  slider(stage, 'rotate', 0, 360, 1, 0, (v) => (angle = v), (v) => `${v}°`);
  slider(stage, 'scale', 0.3, 3, 0.05, 1, (v) => (scale = v));
  return stage.dispose;
};

export default mount;
