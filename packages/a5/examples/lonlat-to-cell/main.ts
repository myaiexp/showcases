// lonLatToCell: the cell a point falls in at a chosen resolution
import { cellEdgeLengthAvg, cellToBoundary, lonLatToCell, u64ToHex } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, ll, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer over the globe, or click. Drag to turn it.' });
  const map = createMap(stage, { center: city('Paris') });

  let res = 7;
  let at: LonLat = city('Paris');
  let ring = cellToBoundary(lonLatToCell(at, res));
  const index = (p: LonLat): void => {
    at = p;
    const cell = lonLatToCell(at, res);
    ring = cellToBoundary(cell);
    stage.say(`resolution ${res}: ${u64ToHex(cell)}`);
    stage.info(`lonLatToCell([${at[0].toFixed(4)}, ${at[1].toFixed(4)}], ${res})\n→ ${cell}n\n→ 0x${u64ToHex(cell)}`);
    map.redraw();
  };
  // Cards keep Paris centred: the point circles it, so centring on the point would let the view drift.
  const zoom = (): void =>
    map.view(stage.preview ? city('Paris') : at, Math.min(40000, (cellEdgeLengthAvg(res) / 1000) * (stage.preview ? 9 : 7)));

  map.render(() => {
    map.cell(ring, { fill: 'rgba(255,190,70,0.5)', stroke: '#ffd27a', width: 2 });
    map.dot(at, 4, '#fff', '#0b1220');
  });
  stage.slider('resolution', { min: 2, max: 14, step: 1, value: res, onInput: (v) => ((res = v), zoom(), index(at)) });
  map.onClick(index);
  map.onMove((p) => p && index(p));
  zoom();
  index(at);

  if (stage.preview) {
    // Cards: the point circles Paris, and the resolution steps up and down.
    let t = 0;
    stage.every(4000, (i) => ((res = [5, 7, 9, 7][i % 4]!), zoom()));
    stage.frame((_t, dt) => {
      t += dt;
      const r = (cellEdgeLengthAvg(res) / 1000) * 0.9;
      index(ll(city('Paris')[0] + (r * Math.cos(t)) / 73, city('Paris')[1] + (r * Math.sin(t)) / 111));
    });
  }
  return stage.dispose;
};

export default mount;
