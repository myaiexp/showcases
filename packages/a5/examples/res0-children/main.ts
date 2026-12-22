// Resolution-0 cells have 5 children (the quintants); every other cell has 4
import { cellEdgeLengthAvg, cellToBoundary, cellToChildren, cellToLonLat, getRes0Cells } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

type Ring = ReturnType<typeof cellToBoundary>;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to turn the globe. Compare the two parent levels.' });
  const map = createMap(stage, { center: [0, 0], drag: true });
  const origins = getRes0Cells();

  let origin = 0;
  let level = 0; // resolution of the parent
  let parentRing: Ring = [];
  let kids: Ring[] = [];
  let centres: [number, number][] = [];
  const update = (): void => {
    const root = origins[origin]!;
    // A resolution-1 parent: the first quintant of this origin.
    const parent = level === 0 ? root : cellToChildren(root, 1)[0]!;
    const children = cellToChildren(parent);
    parentRing = cellToBoundary(parent);
    kids = children.map((c) => cellToBoundary(c));
    centres = children.map((c) => cellToLonLat(c));
    map.view(cellToLonLat(parent), Math.min(40000, (cellEdgeLengthAvg(level) / 1000) * (stage.preview ? 4.6 : 3.4)));
    stage.say(`a resolution-${level} cell has ${children.length} children`);
    stage.info(`getRes0Cells()[${origin}]${level ? ' → cellToChildren(…, 1)[0]' : ''} = parent at resolution ${level}\ncellToChildren(parent) → ${children.length} cells at resolution ${level + 1}`);
    map.redraw();
  };

  map.render(() => {
    kids.forEach((k, i) => map.cell(k, { fill: `hsla(${i * 62},75%,55%,0.4)`, stroke: `hsla(${i * 62},90%,75%,0.9)`, width: 1.5 }));
    map.cell(parentRing, { stroke: '#fff', width: 2.2 });
    centres.forEach((c, i) => map.label(c, String(i), { align: 'center', size: stage.preview ? 13 : 15 }));
  });
  stage.select('origin', { options: origins.map((_, i) => ({ value: i, label: `${i}` })), value: origin, onChange: (v) => ((origin = v), update()) });
  stage.select('parent resolution', { options: [{ value: 0, label: '0 (5 children)' }, { value: 1, label: '1 (4 children)' }], value: level, onChange: (v) => ((level = v), update()) });
  if (stage.preview) stage.every(2200, (i) => {
    origin = Math.floor(i / 2) % 12;
    level = i % 2;
    update();
  });
  update();
  return stage.dispose;
};

export default mount;
