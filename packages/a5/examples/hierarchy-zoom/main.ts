// A cell split by cellToChildren again and again while the view zooms in
import { cellEdgeLengthAvg, cellToBoundary, cellToChildren, cellToLonLat, getResolution, lonLatToCell, u64ToHex } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const FIRST = 2;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each colour is one generation of children. Children overlap their parent rather than nest.' });
  const map = createMap(stage, { center: city('Paris'), km: 6000 });

  let deepest = 10;
  let chain: bigint[] = [lonLatToCell(city('Paris'), FIRST)];
  // generations[i] = the children of chain[i], with their boundaries drawn once.
  let generations: { res: number; rings: LonLat[][] }[] = [];
  let target = { c: city('Paris') as LonLat, km: 6000 };

  const step = (): void => {
    if (getResolution(chain[chain.length - 1]!) >= deepest) {
      chain = [chain[0]!];
      generations = [];
      target = { c: city('Paris'), km: 6000 };
    }
    const parent = chain[chain.length - 1]!;
    // Four children per cell (five for a resolution-0 cell): split, then follow one of them down.
    const kids = cellToChildren(parent);
    const r = getResolution(kids[0]!);
    generations.push({ res: r, rings: kids.map((k) => cellToBoundary(k)) });
    const next = kids[(chain.length * 3 + 1) % kids.length]!;
    chain.push(next);
    target = { c: cellToLonLat(next), km: (cellEdgeLengthAvg(r) / 1000) * 4 };
    stage.say(`cellToChildren(parent) → ${kids.length} cells at resolution ${r}`);
    stage.info(`parent 0x${u64ToHex(parent)} (res ${r - 1})\nchildren ${kids.map((k) => u64ToHex(k)).join('\n         ')}\nfollowing 0x${u64ToHex(next)} down to the next split`);
  };

  map.render(() => {
    // Only the two newest generations are filled: older, far larger cells would wash the view in
    // one colour once zoomed in, so they stay as outlines.
    generations.forEach((g, i) => {
      const t = (g.res - FIRST - 1) / Math.max(1, deepest - FIRST - 1);
      const recent = i >= generations.length - 2;
      map.cells(g.rings, {
        fill: recent ? `hsla(${30 + t * 280}, 85%, 58%, 0.45)` : undefined,
        stroke: `hsla(${30 + t * 280}, 95%, 75%, ${recent ? 0.95 : 0.5})`,
        width: recent ? 1.2 : 0.8,
      });
    });
  });

  stage.slider('Deepest resolution', { min: 4, max: 14, step: 1, value: deepest, onInput: (v) => (deepest = v) });
  stage.button('Restart', { onClick: () => {
    chain = [chain[0]!];
    generations = [];
    target = { c: city('Paris'), km: 6000 };
  } });
  stage.every(stage.preview ? 1100 : 1700, step);
  step();

  // Glide: centre and zoom ease towards the latest child, so each split lands at a readable size.
  let km = 6000;
  let cx: number = map.center[0];
  let cy: number = map.center[1];
  stage.frame((_t, dt) => {
    const k = 1 - Math.exp(-dt * 3.2);
    km *= Math.pow(target.km / km, k);
    cx += (target.c[0] - cx) * k;
    cy += (target.c[1] - cy) * k;
    map.view([cx, cy], km);
  });
  return stage.dispose;
};

export default mount;
