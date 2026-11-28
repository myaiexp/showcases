// Item events: onMouseEnter and onMouseLeave on circles, driven by a ghost pointer in cards
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Move over the dots: each one grows and lights up on onMouseEnter and relaxes on onMouseLeave.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const dots: paper.Path[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const dot = new Path.Circle({ center: [90 + col * 95, 95 + row * 105], radius: 34, fillColor: new Color(1, 1, 1, 0.14), strokeColor: new Color(1, 1, 1, 0.4) });
      dot.data = { hue: (row * 5 + col) * 24, target: 1, scale: 1 };
      dot.onMouseEnter = () => {
        dot.data.target = 1.45;
        dot.fillColor = new Color({ hue: dot.data.hue as number, saturation: 0.65, brightness: 1 });
      };
      dot.onMouseLeave = () => {
        dot.data.target = 1;
        dot.fillColor = new Color(1, 1, 1, 0.14);
      };
      dots.push(dot);
    }
  }
  scope.view.onFrame = () => {
    for (const dot of dots) {
      const next = (dot.data.scale as number) + ((dot.data.target as number) - (dot.data.scale as number)) * 0.2;
      dot.scale(next / (dot.data.scale as number));
      dot.data.scale = next;
    }
  };
  const ghost = stage.ghost(scope.view);
  if (stage.preview) {
    stage.repeat(async () => {
      await ghost.hover([[50, 60], [200, 120], [330, 200], [470, 300], [250, 330], [90, 200]], 4200);
    }, 300);
  }
  return stage.dispose;
};

export default mount;
