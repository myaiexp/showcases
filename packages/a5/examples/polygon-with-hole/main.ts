// polygonToCells with a hole: an array of rings, outer first, then holes
import { cellToBoundary, count, polygonToCells, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, lls } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch the hole off to fill the whole box.' });
  const map = createMap(stage, { center: [2.335, 48.855], km: stage.preview ? 30 : 42, drag: false });
  const ring = lls([[2.25, 48.81], [2.42, 48.81], [2.42, 48.9], [2.25, 48.9]]);
  const hole = lls([[2.3, 48.84], [2.37, 48.84], [2.37, 48.87], [2.3, 48.87]]);

  const RES = 13;
  let withHole = true;
  const draw = (covering: BigUint64Array): ReturnType<typeof cellToBoundary>[] => [...uncompact(covering)].map((c) => cellToBoundary(c));
  const full = polygonToCells(ring, RES);
  const holed = polygonToCells([ring, hole], RES);
  const fullRings = draw(full);
  const holedRings = draw(holed);

  const show = (): void => {
    stage.say(withHole ? `${count(holed)} cells: the hole is left empty` : `${count(full)} cells: no hole`);
    stage.info(`polygonToCells(ring, ${RES}) → ${count(full)} cells\npolygonToCells([ring, hole], ${RES}) → ${count(holed)} cells\n${count(full) - count(holed)} cells fall in the hole`);
    map.redraw();
  };
  map.render(() => {
    map.cells(withHole ? holedRings : fullRings, { fill: 'rgba(90,170,235,0.4)', stroke: 'rgba(190,225,255,0.7)', width: 0.7 });
    map.line([...ring, ring[0]!], { stroke: '#ffd27a', width: 2 });
    if (withHole) map.line([...hole, hole[0]!], { stroke: '#ff6b8a', width: 2, dash: [5, 4] });
  });
  stage.toggle('hole', { checked: withHole, onChange: (v) => ((withHole = v), show()) });
  if (stage.preview) stage.every(1800, (i) => ((withHole = i % 2 === 0), show()));
  show();
  return stage.dispose;
};

export default mount;
