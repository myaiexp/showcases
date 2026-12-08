// Every resolution-3 cell on a turning globe, lit in curve (ID) order
import { cellToBoundary, cellToChildren, cellToLonLat, getNumCells } from 'a5-js';
import { geoContains } from 'd3-geo';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { land } from '../../shared/world.ts';

const RESOLUTION = 3;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to turn the globe.' });
  const map = createMap(stage, { center: [10, 25] });

  // The world cell (0n) is the root of the hierarchy: its children at resolution 3 are every cell.
  // They come back in curve order, so neighbouring IDs are neighbouring places.
  const ids = cellToChildren(0n, RESOLUTION);
  const cells = ids.map((id) => {
    const ring = cellToBoundary(id);
    const onLand = geoContains(land(), cellToLonLat(id));
    return { ring, onLand };
  });
  const landRings = cells.filter((c) => c.onLand).map((c) => c.ring);
  const seaRings = cells.filter((c) => !c.onLand).map((c) => c.ring);

  // A bright head runs along the cell list; the 40 cells behind it fade out.
  let head = 0;
  map.render(() => {
    map.cells(seaRings, { fill: 'rgba(70,120,190,0.18)', stroke: 'rgba(140,180,240,0.25)', width: 0.6 });
    map.cells(landRings, { fill: 'rgba(120,200,160,0.35)', stroke: 'rgba(170,230,200,0.45)', width: 0.6 });
    for (let k = 0; k < 40; k++) {
      const i = Math.floor(head) - k;
      if (i < 0) break;
      const a = 1 - k / 40;
      map.cell(cells[i]!.ring, { fill: `rgba(255,${190 - k * 2},80,${0.9 * a})` });
    }
  });

  stage.say(`${getNumCells(RESOLUTION)} equal-area pentagons, lit in cell-ID order`);
  stage.info(`cellToChildren(0n, ${RESOLUTION}) → ${ids.length} cells; first ID 0x${ids[0]!.toString(16)}`);

  stage.frame((t, dt) => {
    head = (head + dt * (stage.preview ? 40 : 60)) % cells.length;
    const c = map.center;
    map.view([c[0] + dt * 8, c[1]]);
  });
  return stage.dispose;
};

export default mount;
