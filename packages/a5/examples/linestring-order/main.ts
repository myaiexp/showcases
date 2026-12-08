// lineStringToCells order: discovery order follows the path, ID order doesn't
import { cellToBoundary, cellToLonLat, lineStringToCells } from 'a5-js';
import { geoDistance } from 'd3-geo';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hue runs from red (first) to violet (last). Numbers show each cell\'s position.' });
  const map = createMap(stage, { center: [5, 46.5], km: 3200, drag: false });
  const route = [city('Madrid'), city('Paris'), city('Berlin')];

  let res = 6;
  let sorted = false;
  let order: bigint[] = [];
  let rings: ReturnType<typeof cellToBoundary>[] = [];
  // Consecutive cells in a list that sit more than two cell-widths apart: jumps in the ordering.
  const jumps = (ids: bigint[]): number => {
    const gap = (2 * 4649 * 1000) / 2 ** res / 6371008.8;
    return ids.slice(1).filter((c, i) => geoDistance(cellToLonLat(ids[i]!), cellToLonLat(c)) > gap).length;
  };
  const build = (): void => {
    const found = lineStringToCells(route, res); // discovery order
    order = sorted ? [...found].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)) : found;
    rings = order.map((c) => cellToBoundary(c));
    stage.say(sorted ? 'Sorted by ID: neighbours along the path are far apart in the list' : 'In the order lineStringToCells returned: follows the path');
    stage.info(`lineStringToCells(route, ${res}) → ${found.length} cells\ndiscovery order: ${jumps(found)} jumps of more than two cell-widths\nsorted by ID:    ${jumps([...found].sort((a, b) => (a < b ? -1 : 1)))} jumps\nfirst three shown: ${order.slice(0, 3).map((c) => '0x' + c.toString(16)).join(', ')}`);
    map.redraw();
  };

  map.render(() => {
    rings.forEach((r, i) => map.cell(r, { fill: `hsla(${(i / rings.length) * 300},80%,55%,0.7)`, stroke: 'rgba(10,15,25,0.6)', width: 0.7 }));
    if (rings.length <= 80) order.forEach((c, i) => map.label(cellToLonLat(c), String(i), { align: 'center', size: stage.preview ? 8 : 10 }));
  });
  stage.toggle('sorted by ID', { checked: sorted, onChange: (v) => ((sorted = v), build()) });
  stage.slider('resolution', { min: 5, max: 7, step: 1, value: res, onInput: (v) => ((res = v), build()) });
  if (stage.preview) stage.every(2200, (i) => ((sorted = i % 2 === 1), build()));
  build();
  return stage.dispose;
};

export default mount;
