// gridDisk vs gridDiskVertex: the cells only the vertex version reaches
import { cellToBoundary, count, gridDisk, gridDiskVertex, lonLatToCell, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const RESOLUTION = 10;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Blue: edge hops only. Orange: reached only when a shared corner counts. Click to move the centre.' });
  const map = createMap(stage, { center: city('Madrid'), km: stage.preview ? 70 : 100 });

  let centre = lonLatToCell(city('Madrid'), RESOLUTION);
  let k = 3;
  let both: LonLat[][] = [];
  let vertexOnly: LonLat[][] = [];
  let middle: LonLat[] = [];

  const update = (): void => {
    const edge = gridDisk(centre, k);
    const vertex = gridDiskVertex(centre, k);
    const edgeCells = new Set(uncompact(edge));
    const vertexCells = Array.from(uncompact(vertex));
    both = vertexCells.filter((c) => edgeCells.has(c) && c !== centre).map((c) => cellToBoundary(c));
    vertexOnly = vertexCells.filter((c) => !edgeCells.has(c)).map((c) => cellToBoundary(c));
    middle = cellToBoundary(centre);
    stage.say(`k = ${k}: gridDisk ${count(edge)} cells, gridDiskVertex ${count(vertex)} cells`);
    stage.info(
      `gridDisk(centre, ${k})       → ${count(edge)} cells (${edge.length} stored)\ngridDiskVertex(centre, ${k}) → ${count(vertex)} cells (${vertex.length} stored)\n` +
        `only reached through a corner: ${vertexOnly.length} cells`,
    );
    map.redraw();
  };

  map.render(() => {
    map.cells(vertexOnly, { fill: 'rgba(255,150,60,0.75)', stroke: 'rgba(10,15,25,0.7)', width: 0.8 });
    map.cells(both, { fill: 'rgba(80,150,255,0.7)', stroke: 'rgba(10,15,25,0.7)', width: 0.8 });
    map.cell(middle, { fill: 'rgba(255,255,255,0.9)', stroke: 'rgba(10,15,25,0.9)', width: 1 });
  });

  stage.slider('k (hops)', { min: 1, max: 8, step: 1, value: k, onInput: (v) => ((k = v), update()) });
  map.onClick((at) => ((centre = lonLatToCell(at, RESOLUTION)), update()));
  update();
  if (stage.preview) stage.every(800, (i) => ((k = [1, 2, 3, 4, 5, 4, 3, 2][i % 8]!), update()));
  return stage.dispose;
};

export default mount;
