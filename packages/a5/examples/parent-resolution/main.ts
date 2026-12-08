// cellToParent with a parentResolution: one jump equals many single steps
import { cellEdgeLengthAvg, cellToBoundary, cellToLonLat, cellToParent, getResolution, lonLatToCell, u64ToHex } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const RES = 10;
const hex = (c: bigint): string => `0x${u64ToHex(c)}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the map to choose another cell.' });
  const map = createMap(stage, { center: city('Paris'), drag: false });

  let at: LonLat = city('Paris');
  let target = 6;
  let cell = lonLatToCell(at, RES);
  let steps: bigint[] = [];
  let parent = 0n;
  const update = (): void => {
    cell = lonLatToCell(at, RES);
    parent = cellToParent(cell, target); // one jump
    steps = [];
    let c = cell;
    while (getResolution(c) > target) steps.push((c = cellToParent(c))); // many single steps
    map.view(cellToLonLat(parent), (cellEdgeLengthAvg(target) / 1000) * (stage.preview ? 4.6 : 3.2));
    stage.say(`${RES - target} levels up in one call: ${parent === c ? 'same cell as the steps' : 'DIFFERENT'}`);
    stage.info(`cellToParent(cell, ${target}) → ${hex(parent)}\n${steps.map((s, i) => `step ${i + 1}: cellToParent(…) → res ${RES - i - 1} ${hex(s)}`).join('\n')}\njump === steps → ${parent === c}`);
    map.redraw();
  };

  map.render(() => {
    steps.slice(0, -1).forEach((s) => map.cell(cellToBoundary(s), { stroke: 'rgba(255,255,255,0.35)', width: 1, dash: [3, 3] }));
    map.cell(cellToBoundary(parent), { fill: 'rgba(80,160,235,0.35)', stroke: '#9cc8ff', width: 2 });
    map.cell(cellToBoundary(cell), { fill: 'rgba(255,190,70,0.75)', stroke: '#ffd27a', width: 1.5 });
  });
  const slider = stage.slider('parent resolution', { min: 1, max: RES - 1, step: 1, value: target, onInput: (v) => ((target = v), update()) });
  map.onClick((p) => ((at = p), update()));
  if (stage.preview) stage.every(1600, (i) => ((target = [8, 6, 4, 2, 3, 5, 7][i % 7]!), update()));
  slider?.set(target);
  update();
  return stage.dispose;
};

export default mount;
