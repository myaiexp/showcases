// Dash: PathItem#dash cuts a dashed stroke into a group of open paths you can style one by one
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'path.dash({ dashArray: [24, 14] }) returns the dashes as paths; each gets its own hue and width.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const spiral = new Path({ strokeColor: new Color('white'), strokeWidth: 10, strokeCap: 'round', insert: false });
  for (let i = 0; i <= 90; i++) {
    const a = i * 0.28;
    spiral.add([280 + Math.cos(a) * (14 + i * 1.7), 200 + Math.sin(a) * (14 + i * 1.7) * 0.85]);
  }
  spiral.smooth();
  let pieces: paper.Group | null = null;
  scope.view.onFrame = (event: { time: number }) => {
    pieces?.remove();
    pieces = spiral.dash({ dashArray: [26, 14], dashOffset: event.time * 40, insert: false });
    scope.project.activeLayer.addChild(pieces);
    pieces.children.forEach((dash, i) => {
      dash.strokeColor = new Color({ hue: (i * 11 + event.time * 40) % 360, saturation: 0.65, brightness: 1 });
      dash.strokeWidth = 4 + (i % 6) * 1.6;
    });
  };
  return stage.dispose;
};

export default mount;
