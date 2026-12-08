// Triangle.incenter, circumcenter, orthocenter and medial, with the circles they make
import { CanvasSpace, Group, Pt, Triangle } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: it is one corner of the triangle. The other two corners slowly drift.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let showMedial = true;

  space.add((time) => {
    const t = time / 1000;
    const w = space.width;
    const h = space.height;
    // two corners sway along the bottom; the pointer is the third
    const tri = new Group(new Pt(w * (0.2 + 0.05 * Math.sin(t * 0.6)), h * 0.8), new Pt(w * (0.8 + 0.05 * Math.cos(t * 0.5)), h * (0.78 + 0.05 * Math.sin(t * 0.4))), space.pointer);
    const inc = Triangle.incircle(tri);
    const circ = Triangle.circumcircle(tri);
    const orth = Triangle.orthocenter(tri);

    form.fill('rgba(255,255,255,0.06)').stroke('#fff', 2).polygon(tri);
    if (showMedial) form.strokeOnly('rgba(123,216,143,0.8)', 1.5).polygon(Triangle.medial(tri));
    if (inc) form.fill('rgba(255,209,102,0.12)').stroke('#ffd166', 1.5).circle(inc);
    // a nearly flat triangle has a huge circumcircle: skip it
    if (circ && circ[1]!.x < Math.max(w, h) * 2) form.strokeOnly('#4dabff', 1.5).circle(circ);
    const dot = (p: Pt | undefined, color: string): void => void (p && form.fillOnly(color).point(p, 5, 'circle'));
    dot(Triangle.incenter(tri), '#ffd166');
    dot(Triangle.circumcenter(tri), '#4dabff');
    dot(orth, '#ff5a7a');
    stage.info(`incenter ${Triangle.incenter(tri)?.$round().toString()} (yellow, with incircle)\ncircumcenter ${Triangle.circumcenter(tri)?.$round().toString()} (blue, with circumcircle)\northocenter ${orth?.$round().toString()} (red)\nTriangle.medial: green triangle through the side midpoints`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.toggle('medial', { checked: showMedial, onChange: (v) => (showMedial = v) });
  stage.say('Triangle.incircle, circumcircle, orthocenter, medial');
  return stage.dispose;
};

export default mount;
