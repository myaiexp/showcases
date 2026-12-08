// cellToSubcells and cellToSupercell: grouping cells by location
import { cellEdgeLengthAvg, cellToBoundary, cellToChildren, cellToSubcells, cellToSupercell, lonLatToCell, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, ll } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

const RES = 8;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every subcell reports the white cell as its supercell.' });
  const map = createMap(stage, { center: [2.35, 48.85], drag: false });

  const cell = lonLatToCell(ll(2.35, 48.85), RES);
  let target = 11;
  let rings: ReturnType<typeof cellToBoundary>[] = [];
  const build = (): void => {
    const subcells = [...uncompact(cellToSubcells(cell, target))];
    const all = subcells.every((s) => cellToSupercell(s, RES) === cell);
    rings = subcells.map((s) => cellToBoundary(s));
    map.view([2.35, 48.85], (cellEdgeLengthAvg(RES) / 1000) * (stage.preview ? 4.2 : 3));
    stage.say(`${subcells.length} subcells at resolution ${target}, all inside the cell: ${all}`);
    stage.info(`const subcells = uncompact(cellToSubcells(cell, ${target})) → ${subcells.length} cells\nsubcells.every((s) => cellToSupercell(s, ${RES}) === cell) → ${all}\ncellToChildren(cell, ${target}).length → ${cellToChildren(cell, target).length}`);
    map.redraw();
  };

  map.render(() => {
    rings.forEach((r, i) => map.cell(r, { fill: `hsla(${(i * 23) % 360},70%,55%,0.45)`, stroke: 'rgba(10,15,25,0.7)', width: 0.8 }));
    map.cell(cellToBoundary(cell), { stroke: '#fff', width: 2.5 });
  });
  stage.slider('subcell resolution', { min: 9, max: 12, step: 1, value: target, onInput: (v) => ((target = v), build()) });
  if (stage.preview) stage.every(1800, (i) => ((target = 9 + (i % 4)), build()));
  build();
  return stage.dispose;
};

export default mount;
