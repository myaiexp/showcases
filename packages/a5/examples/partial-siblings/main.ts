// compact merges only complete groups of four siblings: click cells to see
import { cellToBoundary, cellToChildren, cellToLonLat, compact, count, getResolution, isCompactionMarker, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a cell to select or clear it. Gold outlines are parents that compact produced.' });
  const root = 0x6a80000000000000n; // resolution 2
  const map = createMap(stage, { center: cellToLonLat(root), km: stage.preview ? 3300 : 3000 });

  // 4 children, each with 4 children: 16 cells at resolution 4 in 4 sibling groups.
  const cells = cellToChildren(root).flatMap((c) => cellToChildren(c));
  const rings = new Map(cells.map((c) => [c, cellToBoundary(c)]));
  const selected = new Set<bigint>(cells.slice(0, 4).concat(cells.slice(5, 8), cells.slice(8, 9)));
  let stored: bigint[] = [];

  const update = (): void => {
    const covering = compact([...selected]);
    stored = Array.from(covering).filter((c) => !isCompactionMarker(c));
    const merged = stored.filter((c) => getResolution(c) < 4).length;
    stage.say(`${selected.size} cells selected → ${stored.length} stored (${merged} merged parents)`);
    stage.info(
      `compact([${selected.size} cells at resolution 4]) → ${covering.length} values: ${stored.map((c) => `res ${getResolution(c)}`).join(', ') || 'empty'}\n` +
        `count = ${covering.length ? count(covering) : 0n}   (the same ${selected.size} cells, however they are stored)`,
    );
    map.redraw();
  };

  map.render(() => {
    for (const c of cells) {
      const on = selected.has(c);
      map.cell(rings.get(c)!, { fill: on ? 'rgba(90,170,255,0.65)' : 'rgba(255,255,255,0.05)', stroke: on ? '#fff' : 'rgba(255,255,255,0.3)', width: on ? 1.2 : 0.8 });
    }
    // A stored cell above resolution 4 is a complete sibling group that compact folded into its parent.
    for (const c of stored) if (getResolution(c) < 4) map.cell(cellToBoundary(c), { stroke: '#ffd37a', width: 2.4 });
  });

  const toggle = (c: bigint): void => void (selected.delete(c) || selected.add(c));
  map.onClick((at) => {
    const c = lonLatToCell(at, 4);
    if (rings.has(c)) (toggle(c), update());
  });
  stage.button('Select all', { onClick: () => (cells.forEach((c) => selected.add(c)), update()) });
  stage.button('Clear', { onClick: () => (selected.clear(), update()) });
  update();

  // Cards flip a cell every beat; each group of four completes and folds up, then breaks again.
  if (stage.preview) {
    const order = [3, 4, 7, 11, 12, 13, 14, 15, 1, 2, 5, 6, 9, 10];
    stage.every(650, (i) => (toggle(cells[order[i % order.length]!]!), update()));
  }
  return stage.dispose;
};

export default mount;
