// polygonToCells containment: 'center' vs 'overlapping' and the extra cells
import { cellToBoundary, count, difference, polygonToCells, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, ll } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

type Ring = ReturnType<typeof cellToBoundary>;
const rings = (covering: BigUint64Array): Ring[] => [...uncompact(covering)].map((c) => cellToBoundary(c));

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Blue cells are inside by centre; amber cells only touch the polygon.' });
  const map = createMap(stage, { center: [2.335, 48.855], km: 40, drag: false });

  let res = 12;
  let angle = 20;
  let outline: [number, number][] = [];
  let inside: Ring[] = [];
  let extra: Ring[] = [];
  const build = (): void => {
    // A 18 km x 10 km rectangle around Paris, turned by `angle` degrees.
    const a = (angle * Math.PI) / 180;
    outline = [[-9, -5], [9, -5], [9, 5], [-9, 5]].map(([u, v]) => {
      const east = u! * Math.cos(a) - v! * Math.sin(a);
      const north = u! * Math.sin(a) + v! * Math.cos(a);
      return [2.335 + east / (111.32 * Math.cos((48.855 * Math.PI) / 180)), 48.855 + north / 111.32];
    });
    const polygon = outline.map(([x, y]) => ll(x!, y!));
    const centre = polygonToCells(polygon, res);
    const touching = polygonToCells(polygon, res, { containment: 'overlapping' });
    const only = difference(touching, centre); // a superset minus the subset: the cells that merely touch
    inside = rings(centre);
    extra = rings(only);
    stage.say(`${count(centre)} cells by centre, ${count(touching)} touching: ${count(only)} more`);
    stage.info(`polygonToCells(polygon, ${res})                              → ${count(centre)} cells\npolygonToCells(polygon, ${res}, { containment: 'overlapping' }) → ${count(touching)} cells\ndifference(overlapping, center) → ${count(only)} cells`);
    map.redraw();
  };

  map.render(() => {
    map.cells(extra, { fill: 'rgba(255,170,70,0.5)', stroke: 'rgba(255,215,150,0.8)', width: 0.8 });
    map.cells(inside, { fill: 'rgba(80,160,235,0.5)', stroke: 'rgba(190,225,255,0.8)', width: 0.8 });
    map.line([...outline, outline[0]!], { stroke: '#fff', width: 2 });
  });
  stage.slider('angle', { min: 0, max: 90, step: 5, value: angle, format: (v) => `${v}°`, onInput: (v) => ((angle = v), build()) });
  stage.slider('resolution', { min: 10, max: 13, step: 1, value: res, onInput: (v) => ((res = v), build()) });
  if (stage.preview) stage.every(600, (i) => ((angle = (i * 10) % 90), build()));
  build();
  return stage.dispose;
};

export default mount;
