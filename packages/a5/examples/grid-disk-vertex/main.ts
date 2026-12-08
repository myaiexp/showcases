// gridDiskVertex: cells within k hops when sharing a corner counts as a hop
import { cellToBoundary, count, gridDiskVertex, lonLatToCell, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const RESOLUTION = 10;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the map to move the centre cell.' });
  const map = createMap(stage, { center: city('Berlin'), km: stage.preview ? 80 : 120 });

  let centre = lonLatToCell(city('Berlin'), RESOLUTION);
  let k = 2;
  let rings: LonLat[][][] = [];

  const update = (): void => {
    rings = [];
    const sizes: string[] = [];
    let inner = new Set<bigint>();
    for (let j = 0; j <= k; j++) {
      // Each hop follows edge neighbours and vertex neighbours, so ring 1 is wider than gridDisk's five.
      const disk = uncompact(gridDiskVertex(centre, j));
      rings.push(Array.from(disk).filter((c) => !inner.has(c)).map((c) => cellToBoundary(c)));
      sizes.push(`k=${j}: ${disk.length}`);
      inner = new Set(disk);
    }
    const disk = gridDiskVertex(centre, k);
    stage.say(`k = ${k}: ${count(disk)} cells, ${disk.length - 1} values stored compacted`);
    stage.info(`gridDiskVertex(0x${centre.toString(16)}, ${k}) → ${count(disk)} cells\ncells per k: ${sizes.join('  ')}\nring 1 alone: ${rings[1]?.length ?? 0} cells that touch the centre`);
    map.redraw();
  };

  map.render(() => {
    rings.forEach((ring, j) => {
      const t = rings.length > 1 ? j / (rings.length - 1) : 0;
      map.cells(ring, { fill: `hsla(${300 - t * 200}, 80%, 62%, ${0.8 - t * 0.35})`, stroke: 'rgba(10,15,25,0.7)', width: 0.8 });
    });
  });

  stage.slider('k (hops)', { min: 0, max: 8, step: 1, value: k, onInput: (v) => ((k = v), update()) });
  map.onClick((at) => ((centre = lonLatToCell(at, RESOLUTION)), update()));
  update();
  if (stage.preview) stage.every(700, (i) => ((k = [0, 1, 2, 3, 4, 3, 2, 1][i % 8]!), update()));
  return stage.dispose;
};

export default mount;
