// Polygon.bisector at every corner, and Polygon.midpoints nested into a spiral of shrinking polygons
import { CanvasSpace, Create, Group, Polygon } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Arrows are the corner bisectors; the nested polygons join midpoints a fraction t along each side.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let sides = 6;

  space.add((time) => {
    const t = time / 1000;
    const R = Math.min(space.width, space.height) * 0.4;
    const frac = 0.15 + 0.1 * (1 + Math.sin(t * 0.6));
    const poly = Group.fromPtArray(Create.radialPts(space.center, R, sides, t * 0.2).map((p, i) => space.center.$add(p.$subtract(space.center).multiply(0.8 + 0.2 * Math.sin(t + i * 2)))));

    // midpoints( poly, closePath, t ) again and again: each polygon sits inside the last
    let layer = poly;
    for (let i = 0; i < 12; i++) {
      form.strokeOnly(`hsla(${200 + i * 12},75%,65%,${1 - i * 0.06})`, 1.4).polygon(layer);
      layer = Polygon.midpoints(layer, true, frac);
    }
    // bisector gives a direction at each corner (the average of the two side directions)
    poly.forEach((p, i) => {
      const dir = Polygon.bisector(poly, i);
      if (dir) form.strokeOnly('#ffd166', 2).line([p, p.$add(dir.$unit().multiply(R * 0.3))]);
    });
    form.fillOnly('#fff').points(poly, 3, 'circle');
    stage.info(`Polygon.midpoints( layer, true, ${frac.toFixed(2)} ) x 12\nPolygon.bisector( poly, i ) for each of ${sides} corners`);
  });

  space.play();
  stage.slider('sides', { min: 3, max: 10, step: 1, value: sides, onInput: (v) => (sides = v) });
  stage.say('Polygon.bisector( poly, i ), Polygon.midpoints( poly, true, t )');
  return stage.dispose;
};

export default mount;
