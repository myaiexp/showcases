// The same seven control points through Curve.catmullRom, Curve.cardinal, Curve.bspline and Curve.bezier
import { CanvasSpace, Curve, Group, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The grey polyline joins the control points. Which curves touch them, and which only get pulled toward them?' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1120', retina: true }));
  const form = space.getForm();

  const show = { catmullRom: true, cardinal: true, bspline: true, bezier: true };
  const colours = { catmullRom: '#7fd3ff', cardinal: '#ffd166', bspline: '#ff8fa3', bezier: '#8aea92' };

  space.add((time) => {
    const t = time / 1000;
    // seven anchors zig-zagging across the canvas, each swaying a little
    const pts = new Group();
    for (let i = 0; i < 7; i++) {
      const x = space.width * (0.08 + (i / 6) * 0.84);
      const y = space.height * (i % 2 ? 0.28 : 0.72) + Math.sin(t * 0.9 + i * 1.3) * space.height * 0.12;
      pts.push(new Pt(x, y));
    }
    form.strokeOnly('rgba(255,255,255,0.18)', 1).line(pts);
    form.fillOnly('#fff').points(pts, 3, 'circle');

    const w = stage.preview ? 2 : 2.5;
    if (show.catmullRom) form.strokeOnly(colours.catmullRom, w).line(Curve.catmullRom(pts, 20));
    if (show.cardinal) form.strokeOnly(colours.cardinal, w).line(Curve.cardinal(pts, 20, 0.15)); // low tension: tighter corners
    if (show.bspline) form.strokeOnly(colours.bspline, w).line(Curve.bspline(pts, 20));
    // a cubic Bezier takes 4 points per segment, then shares the last: 7 points are two segments
    if (show.bezier) form.strokeOnly(colours.bezier, w).line(Curve.bezier(pts, 20));
    stage.info('catmullRom  passes through every point\ncardinal(…, 0.15) passes through, tension 0.15\nbspline  pulled toward the points, never through them\nbezier  points 2, 3, 5 and 6 act as handles');
  });

  space.bindMouse().bindTouch().play();
  (Object.keys(show) as (keyof typeof show)[]).forEach((k) =>
    stage.toggle(k, { checked: show[k], onChange: (v) => (show[k] = v) }),
  );
  stage.say(stage.preview ? 'catmullRom · cardinal · bspline · bezier' : 'Curve.catmullRom(pts) · Curve.cardinal(pts, steps, tension) · Curve.bspline(pts) · Curve.bezier(pts)');
  return stage.dispose;
};

export default mount;
