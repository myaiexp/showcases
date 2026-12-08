// cellToParent (by ID) vs cellToSupercell (by location): where they differ
import { cellToBoundary, cellToParent, cellToSupercell, lonLatToCell, sphericalCap, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

type Ring = ReturnType<typeof cellToBoundary>;
const FINE = 9;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Fill is the supercell. A red outline means cellToParent names another cell.' });
  const map = createMap(stage, { center: city('Paris'), km: stage.preview ? 190 : 210, drag: false });

  const centre = lonLatToCell(city('Paris'), FINE);
  const cells = [...uncompact(sphericalCap(centre, 60_000))];
  const rings = cells.map((c) => cellToBoundary(c));

  let coarse = 7;
  let fills: Ring[][] = [];
  let apart: Ring[] = [];
  const build = (): void => {
    const hues = new Map<bigint, number>();
    fills = Array.from({ length: 6 }, () => []);
    apart = [];
    cells.forEach((c, i) => {
      const supercell = cellToSupercell(c, coarse); // the coarse cell whose area holds this cell's centre
      const parent = cellToParent(c, coarse); // the coarse cell named by the ID's bits
      if (!hues.has(supercell)) hues.set(supercell, hues.size);
      fills[hues.get(supercell)! % 6]!.push(rings[i]!);
      if (parent !== supercell) apart.push(rings[i]!);
    });
    stage.say(`${apart.length} of ${cells.length} cells have a different parent and supercell`);
    stage.info(`cellToSupercell(cell, ${coarse}) vs cellToParent(cell, ${coarse}) for ${cells.length} cells at resolution ${FINE}\ndisagree: ${apart.length} (${((apart.length / cells.length) * 100).toFixed(0)}%), in ${hues.size} supercells`);
    map.redraw();
  };

  map.render(() => {
    fills.forEach((f, i) => map.cells(f, { fill: `hsla(${i * 60 + 190},65%,55%,0.5)`, stroke: 'rgba(10,15,25,0.6)', width: 0.6 }));
    map.cells(apart, { stroke: '#ff4d6d', width: 2 });
  });
  stage.slider('coarse resolution', { min: 4, max: 8, step: 1, value: coarse, onInput: (v) => ((coarse = v), build()) });
  if (stage.preview) stage.every(2000, (i) => ((coarse = 5 + (i % 4)), build()));
  build();
  return stage.dispose;
};

export default mount;
