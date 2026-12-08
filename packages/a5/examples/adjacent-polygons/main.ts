// Polygons sharing an edge: 'center' coverings partition, 'overlapping' share
import { cellToBoundary, count, intersect, overlaps, polygonToCells, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, lls } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

type Containment = 'center' | 'overlapping';
type Ring = ReturnType<typeof cellToBoundary>;
const rings = (covering: BigUint64Array): Ring[] => [...uncompact(covering)].map((c) => cellToBoundary(c));

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch the containment and watch the seam between the two polygons.' });
  const map = createMap(stage, { center: [2.335, 48.855], km: stage.preview ? 30 : 42, drag: false });
  const left = lls([[2.25, 48.81], [2.335, 48.81], [2.335, 48.9], [2.25, 48.9]]);
  const right = lls([[2.335, 48.81], [2.42, 48.81], [2.42, 48.9], [2.335, 48.9]]);

  const RES = 12;
  let mode: Containment = 'center';
  let a: Ring[] = [];
  let b: Ring[] = [];
  let both: Ring[] = [];
  const build = (): void => {
    const west = polygonToCells(left, RES, { containment: mode });
    const east = polygonToCells(right, RES, { containment: mode });
    const shared = intersect(west, east);
    a = rings(west);
    b = rings(east);
    both = rings(shared);
    stage.say(mode === 'center' ? 'No cell is in both polygons' : `${count(shared)} cells along the seam are in both`);
    stage.info(`west = polygonToCells(left, ${RES}, { containment: '${mode}' }) → ${count(west)} cells\neast = polygonToCells(right, ${RES}, { containment: '${mode}' }) → ${count(east)} cells\noverlaps(west, east) → ${overlaps(west, east)}\ncount(intersect(west, east)) → ${count(shared)}`);
    map.redraw();
  };

  map.render(() => {
    map.cells(a, { fill: 'rgba(80,160,235,0.5)', stroke: 'rgba(190,225,255,0.7)', width: 0.7 });
    map.cells(b, { fill: 'rgba(255,170,70,0.5)', stroke: 'rgba(255,215,150,0.7)', width: 0.7 });
    map.cells(both, { fill: 'rgba(235,90,200,0.85)', stroke: '#fff', width: 1 });
    map.line([...left, left[0]!], { stroke: '#fff', width: 1.5 });
    map.line([...right, right[0]!], { stroke: '#fff', width: 1.5 });
  });
  stage.select<Containment>('containment', {
    options: [{ value: 'center', label: 'center' }, { value: 'overlapping', label: 'overlapping' }],
    value: mode,
    onChange: (v) => ((mode = v), build()),
  });
  if (stage.preview) stage.every(2200, (i) => ((mode = i % 2 === 0 ? 'center' : 'overlapping'), build()));
  build();
  return stage.dispose;
};

export default mount;
