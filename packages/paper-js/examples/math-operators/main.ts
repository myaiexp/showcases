// Point arithmetic in PaperScript: a chain of +, -, * and / applied to one starting point
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const code = `
var colors = ['#ffffff', '#5ad1ff', '#ff6fb5', '#ffc857', '#7cf5c0', '#a78bfa'];
var trail = new Path({ strokeColor: '#3b4658', strokeWidth: 2, dashArray: [6, 8] });
var dots = [];
for (var i = 0; i < 6; i++) {
  dots.push(new Path.Circle({ center: [0, 0], radius: 12, fillColor: colors[i], applyMatrix: false }));
  trail.add([0, 0]);
}

function onFrame(event) {
  var origin = new Point(40, 370);
  var point1 = new Point(20, 20) + new Point(10, 8) * (Math.sin(event.time) + 1);
  var point2 = point1 * 4;                  // multiply
  var point3 = point2 - point1;             // subtract
  var point4 = point3 + 30;                 // add a number to both axes
  var point5 = point4 / 3;                  // divide
  var point6 = point5 * new Point(3, 2);    // component-wise
  var all = [point1, point2, point3, point4, point5, point6];
  for (var i = 0; i < all.length; i++) {
    var p = origin + all[i] * new Point(3.6, -2.6);
    dots[i].position = p;
    trail.segments[i].point = p;
  }
}
`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Six points from one: each step is an operator on the previous point, written in PaperScript.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  scope.execute(code);
  return stage.dispose;
};

export default mount;
