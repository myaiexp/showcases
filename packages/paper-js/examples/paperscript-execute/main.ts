// PaperScript run with scope.execute(): + - * on points, and a global onFrame handler
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Real PaperScript: the compiler turns `a + b` on Points into a call to Point#add.
const code = `
var start = new Point(280, 200);
var step = new Point(70, 0);
var path = new Path({ strokeColor: '#5ad1ff', strokeWidth: 4, strokeCap: 'round', strokeJoin: 'round' });
path.add(start);
var spiral = new Group([path]);

// Operators on points: add a vector, rotate it and shrink it, again and again.
var dots = [];
for (var i = 0; i < 26; i++) {
  start = start + step;
  step = step.rotate(34) * 0.93;
  path.add(start);
  dots.push(new Path.Circle({ center: start, radius: 3 + i / 4, applyMatrix: false, fillColor: { hue: 190 + i * 6, saturation: 0.7, brightness: 1 } }));
  spiral.addChild(dots[i]);
}
path.smooth();

// A global onFrame becomes view.onFrame.
function onFrame(event) {
  spiral.rotate(0.6, view.center);
  for (var i = 0; i < dots.length; i++) {
    dots[i].scaling = 1 + Math.sin(event.time * 3 - i * 0.4) * 0.35;
  }
}
`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'This drawing is PaperScript text: points are added with +, and onFrame is a global function.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);

  // execute() compiles the PaperScript and runs it with this scope's classes as globals.
  scope.execute(code);

  return stage.dispose;
};

export default mount;
