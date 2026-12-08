// gridDisk: every cell within k edge-sharing hops of a centre cell, ring by ring
import { cellToBoundary, count, gridDisk, lonLatToCell, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const RESOLUTION = 10;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the map to move the centre cell.' });
  const map = createMap(stage, { center: city('Paris'), km: stage.preview ? 90 : 140 });

  let centre = lonLatToCell(city('Paris'), RESOLUTION);
  let k = 3;
  // Ring j is the disk of j hops minus the disk of j - 1 hops, so each ring gets its own colour.
  let rings: LonLat[][][] = [];

  const update = (): void => {
    rings = [];
    let inner = new Set<bigint>();
    for (let j = 0; j <= k; j++) {
      // gridDisk returns a covering (compacted, then a compaction marker); uncompact lists its cells.
      const disk = uncompact(gridDisk(centre, j));
      rings.push([...disk].filter((c) => !inner.has(c)).map((c) => cellToBoundary(c)));
      inner = new Set(disk);
    }
    const disk = gridDisk(centre, k);
    stage.say(`k = ${k}: ${count(disk)} cells, ${disk.length - 1} values stored compacted`);
    stage.info(`gridDisk(0x${centre.toString(16)}, ${k})\n→ ${disk.length} values (the last is the compaction marker)\n→ uncompact: ${count(disk)} cells`);
    map.redraw();
  };

  map.render(() => {
    rings.forEach((ring, j) => {
      const t = rings.length > 1 ? j / (rings.length - 1) : 0;
      map.cells(ring, { fill: `hsla(${40 + t * 160}, 85%, 60%, ${0.75 - t * 0.35})`, stroke: 'rgba(10,15,25,0.7)', width: 0.8 });
    });
  });

  stage.slider('k (hops)', { min: 0, max: 8, step: 1, value: k, onInput: (v) => ((k = v), update()) });
  map.onClick((at) => {
    centre = lonLatToCell(at, RESOLUTION);
    update();
  });
  update();

  // Cards: the disk grows and shrinks on its own.
  if (stage.preview) stage.every(700, (i) => ((k = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1][i % 10]!), update()));
  return stage.dispose;
};

export default mount;
