// One drawing function, painted live by a CanvasSpace and by an SVGSpace
import { CanvasForm, CanvasSpace, Circle, Create, Curve, Num, Pt, SVGForm, SVGSpace, Triangle } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

// The whole drawing. It never asks which kind of space it is painting on.
function draw(form: CanvasForm | SVGForm, size: Pt, time: number, pointer: Pt): void {
  const c = size.$divide(2);
  const R = Math.min(size.x, size.y) * 0.38;
  const t = time / 1000;

  // a soft blob: B-spline through radial anchors that breathe
  const anchors = Create.radialPts(c, R, 9).map((p, i) => {
    const k = 0.7 + 0.3 * Math.sin(t * 1.3 + i * 1.7);
    return c.$add(p.$subtract(c).multiply(k));
  });
  const blob = Curve.bspline(anchors.concat(anchors.slice(0, 3)));
  form.fill('rgba(255,110,150,0.55)').stroke('#ffd1dc', 2).polygon(blob);

  // two triangles turning against each other
  const a = Triangle.fromCenter(c, R * 0.8).rotate2D(t * 0.6, c);
  const b = Triangle.fromCenter(c, R * 0.8).rotate2D(Math.PI / 3 - t * 0.6, c);
  form.fillOnly('rgba(120,200,255,0.25)').polygon(a);
  form.strokeOnly('#9bd7ff', 1.5).polygon(b);

  // ring of dots with a dash of colour that follows the pointer
  Create.radialPts(c, R * 1.18, 24).forEach((p, i) => {
    const near = 1 - Math.min(1, p.$subtract(pointer).magnitude() / (R * 1.2));
    form.fillOnly(`hsl(${(i * 15 + t * 30) % 360},80%,${60 + near * 20}%)`).point(p, 2 + near * 5, 'circle');
  });
  form.strokeOnly('rgba(255,255,255,0.5)', 1).circle(Circle.fromCenter(c, R * 0.12 + Num.cycle((t % 2) / 2) * 6));
  form.fillOnly('#fff').point(pointer, 3, 'circle');
  form.strokeOnly('rgba(255,255,255,0.2)', 1).line([c, pointer]);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left is a canvas, right is an svg element. Same function, same pointer; select a shape on the right to see it is real DOM.' });
  const canvas = stage.own(new CanvasSpace(stage.pane({ label: 'canvas' })).setup({ bgcolor: '#141826', retina: true }));
  const svg = stage.own(new SVGSpace(stage.pane({ svg: true, label: 'svg' })).setup({ bgcolor: '#141826' }));
  const cf = canvas.getForm();
  const sf = svg.getForm();

  canvas.add((time) => draw(cf, canvas.size, time, canvas.pointer));
  // the svg pane has no pointer of its own here: it borrows the canvas pane's
  svg.add((time) => draw(sf, svg.size, time, canvas.pointer.$multiply(svg.width / canvas.width, svg.height / canvas.height)));

  canvas.bindMouse().bindTouch().play();
  svg.play();
  createGhost(stage, canvas).wander({ speed: 0.9 });
  stage.say('CanvasSpace.getForm() and SVGSpace.getForm() share one drawing API');
  return stage.dispose;
};

export default mount;
