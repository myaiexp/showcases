// PaperScript.compile(): operator code beside the plain JavaScript it becomes
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const code = `
var a = new Point(60, 40);
var b = a * 4;
var c = b - a + [20, 0];
var d = c / 3;
var rim = new Path.Circle({ center: [280, 200], radius: 150 });
rim.strokeColor = '#5ad1ff';
rim.strokeWidth = 3;
rim.dashArray = [6, 10];
var dots = [a, b, c, d].map(function (p, i) {
  return new Path.Circle({ center: new Point(280, 200) + p - [100, 90], radius: 14 - i * 2, fillColor: ['#ff6fb5', '#ffc857', '#7cf5c0', '#a78bfa'][i] });
});
function onFrame(event) {
  rim.dashOffset = event.count;
  rim.rotate(0.4);
  dots.forEach(function (dot, i) { dot.fillColor.hue += 0.5 + i; });
}
`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'PaperScript.compile(code) returns the JavaScript that execute() runs; each operator became a call to a helper.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);

  // The compiled form, shown in full views only.
  const compiled = paper.PaperScript.compile(code) as { code: string };
  const view = readout(stage, compiled.code.split('\n').filter((l) => /\b(_\$_|__\$__)/.test(l)).slice(0, 6).join('\n'));
  if (view) view.style.maxHeight = '120px';

  scope.execute(code);
  return stage.dispose;
};

export default mount;
