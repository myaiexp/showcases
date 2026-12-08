// polygonToCells: the cells whose centres lie inside a polygon
import { cellToBoundary, count, polygonToCells, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, lls } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Lower resolutions make bigger cells that follow the box less closely.' });
  const map = createMap(stage, { center: [2.335, 48.855], km: stage.preview ? 30 : 42, drag: false });
  // The bounding box around central Paris from the docs.
  const box = lls([[2.25, 48.81], [2.42, 48.81], [2.42, 48.9], [2.25, 48.9]]);

  let res = 12;
  let rings: ReturnType<typeof cellToBoundary>[] = [];
  const build = (): void => {
    const covering = polygonToCells(box, res); // compacted, with a compaction marker at the end
    rings = [...uncompact(covering)].map((c) => cellToBoundary(c));
    stage.say(`resolution ${res}: ${rings.length} cells`);
    stage.info(`polygonToCells(ring, ${res}) → ${covering.length} values stored compacted\nuncompact(…) → ${count(covering)} cells at resolution ${res}`);
    map.redraw();
  };

  map.render(() => {
    map.cells(rings, { fill: 'rgba(90,170,235,0.4)', stroke: 'rgba(190,225,255,0.8)', width: 0.8 });
    map.line([...box, box[0]!], { stroke: '#ffd27a', width: 2 });
  });
  stage.slider('resolution', { min: 8, max: 14, step: 1, value: res, onInput: (v) => ((res = v), build()) });
  if (stage.preview) stage.every(1500, (i) => ((res = [9, 10, 11, 12, 13, 12, 11, 10][i % 8]!), build()));
  build();
  return stage.dispose;
};

export default mount;
