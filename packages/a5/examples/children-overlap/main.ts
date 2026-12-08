// A cell's children overlap their parent instead of nesting inside it
import { cellEdgeLengthAvg, cellToBoundary, cellToChildren, cellToLonLat, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, ll, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { rng } from '../../shared/random.ts';
import { city } from '../../shared/world.ts';

type Ring = ReturnType<typeof cellToBoundary>;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the map to choose another parent. The docs put the average at about 63% inside.' });
  const map = createMap(stage, { center: city('Paris'), drag: false });

  let res = 8;
  let at: LonLat = city('Paris');
  let parentRing: Ring = [];
  let kids: Ring[] = [];
  let share: number[] = [];
  let spot = 0;
  const update = (): void => {
    const parent = lonLatToCell(at, res);
    const ids = cellToChildren(parent);
    parentRing = cellToBoundary(parent);
    kids = ids.map((c) => cellToBoundary(c));
    // Sample points inside each child (by lonLatToCell) and ask whether the parent cell holds them too.
    const rand = rng(3);
    share = ids.map((child, i) => {
      const xs = kids[i]!.map((p) => p[0]);
      const ys = kids[i]!.map((p) => p[1]);
      let inChild = 0;
      let inBoth = 0;
      for (let n = 0; n < 500; n++) {
        const p = ll(Math.min(...xs) + rand() * (Math.max(...xs) - Math.min(...xs)), Math.min(...ys) + rand() * (Math.max(...ys) - Math.min(...ys)));
        if (lonLatToCell(p, res + 1) !== child) continue;
        inChild++;
        if (lonLatToCell(p, res) === parent) inBoth++;
      }
      return inBoth / Math.max(1, inChild);
    });
    map.view(cellToLonLat(parent), (cellEdgeLengthAvg(res) / 1000) * (stage.preview ? 4.8 : 3.4));
    const mean = share.reduce((a, b) => a + b, 0) / share.length;
    stage.say(`child ${spot}: ${(share[spot]! * 100).toFixed(0)}% inside its parent`);
    stage.info(`children inside the parent (sampled): ${share.map((s, i) => `${i}: ${(s * 100).toFixed(0)}%`).join('  ')}\nmean ${(mean * 100).toFixed(0)}%`);
    map.redraw();
  };

  map.render(() => {
    const hue = (i: number): string => `hsla(${i * 80 + 20},80%,58%,`;
    kids.forEach((k, i) => map.cell(k, { fill: hue(i) + (i === spot ? '0.3)' : '0.15)'), stroke: hue(i) + '0.7)', width: 1 }));
    // Redraw the children clipped to the parent: what lies inside is bright.
    map.ctx.save();
    map.ctx.beginPath();
    map.path({ type: 'Polygon', coordinates: [[...parentRing].reverse()] });
    map.ctx.clip();
    kids.forEach((k, i) => map.cell(k, { fill: hue(i) + (i === spot ? '0.8)' : '0.5)') }));
    map.ctx.restore();
    map.cell(parentRing, { stroke: '#fff', width: 2.2 });
  });
  stage.slider('parent resolution', { min: 2, max: 12, step: 1, value: res, onInput: (v) => ((res = v), update()) });
  map.onClick((p) => ((at = p), update()));
  update();
  stage.every(1100, (i) => ((spot = i % 4), stage.say(`child ${spot}: ${(share[spot]! * 100).toFixed(0)}% inside its parent`), map.redraw()));
  return stage.dispose;
};

export default mount;
