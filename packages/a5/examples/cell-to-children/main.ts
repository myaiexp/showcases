// cellToChildren: children come back in curve order, one level down or several
import { cellEdgeLengthAvg, cellToBoundary, cellToChildren, cellToLonLat, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the map to choose another parent cell.' });
  const map = createMap(stage, { center: city('Paris'), drag: false });

  let res = 6;
  let levels = 1;
  let at: LonLat = city('Paris');
  let parent = lonLatToCell(at, res);
  let rings: ReturnType<typeof cellToBoundary>[] = [];
  let centres: LonLat[] = [];
  const update = (): void => {
    parent = lonLatToCell(at, res);
    const kids = cellToChildren(parent, res + levels); // curve order
    rings = kids.map((c) => cellToBoundary(c));
    centres = kids.map((c) => cellToLonLat(c));
    map.view(cellToLonLat(parent), (cellEdgeLengthAvg(res) / 1000) * (stage.preview ? 4.6 : 3.2));
    stage.say(`${kids.length} children at resolution ${res + levels}`);
    stage.info(`cellToChildren(parent, ${res + levels}) → ${kids.length} cells\n${kids.slice(0, 4).map((c, i) => `${i}: 0x${c.toString(16)}`).join('\n')}${kids.length > 4 ? '\n…' : ''}`);
    map.redraw();
  };

  map.render(() => {
    rings.forEach((r, i) => map.cell(r, { fill: `hsla(${(i / rings.length) * 290},75%,55%,0.55)`, stroke: 'rgba(10,15,25,0.7)', width: 1 }));
    map.cell(cellToBoundary(parent), { stroke: '#fff', width: 2.2 });
    map.line(centres, { stroke: 'rgba(255,255,255,0.85)', width: 1.4 });
    if (rings.length <= 16) centres.forEach((c, i) => map.label(c, String(i), { align: 'center', size: stage.preview ? 12 : 14 }));
  });
  stage.slider('levels down', { min: 1, max: 3, step: 1, value: levels, onInput: (v) => ((levels = v), update()) });
  stage.slider('parent resolution', { min: 2, max: 10, step: 1, value: res, onInput: (v) => ((res = v), update()) });
  map.onClick((p) => ((at = p), update()));
  if (stage.preview) stage.every(2000, (i) => ((levels = 1 + (i % 3)), update()));
  update();
  return stage.dispose;
};

export default mount;
