// cellArea per resolution against everyday things, one cell drawn to fit
import { cellArea, cellEdgeLengthAvg, cellToBoundary, cellToLonLat, getResolution, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';
import { localProject } from './local.ts';
import { nearest } from './scales.ts';

const WIDEST_KM = 12000;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The map is zoomed so that the cell fills it. Resolution 20 is about 30 m², resolution 30 under 30 mm².' });
  const map = createMap(stage, { center: city('Paris'), km: WIDEST_KM });

  let res = 0;
  let ring: LonLat[] = [];
  let centre: LonLat = city('Paris');
  let target = { c: city('Paris') as LonLat, km: WIDEST_KM };

  const show = (r: number): void => {
    res = r;
    const cell = lonLatToCell(city('Paris'), r);
    // segments: 1 keeps the huge resolution-0 and 1 cells to a plain pentagon.
    centre = cellToLonLat(cell);
    ring = cellToBoundary(cell, { segments: r < 2 ? 1 : 'auto' });
    const m2 = cellArea(r);
    const like = nearest(m2);
    const text = m2 >= 1e6 ? `${(m2 / 1e6).toLocaleString('en-US', { maximumSignificantDigits: 4 })} km²` : m2 >= 0.01 ? `${m2.toPrecision(4)} m²` : `${(m2 * 1e6).toFixed(m2 * 1e6 < 100 ? 1 : 0)} mm²`;
    stage.say(`resolution ${r}: ${text}, about ${like.ratio.toPrecision(2)}× ${like.name}`);
    stage.info(`cellArea(${r}) = ${m2.toExponential(4)} m²\ncellEdgeLengthAvg(${r}) = ${cellEdgeLengthAvg(r).toPrecision(5)} m\ncell 0x${cell.toString(16)} (getResolution ${getResolution(cell)})`);
    target = { c: cellToLonLat(cell), km: Math.min(WIDEST_KM, Math.max(0.03, (cellEdgeLengthAvg(r) / 1000) * 3.2)) };
  };

  map.render(() => {
    if (res < 18) return map.cell(ring, { fill: 'rgba(255,200,90,0.7)', stroke: '#fff', width: 1.5 });
    // d3-geo drops shapes under ~6 m, so fine cells are drawn on a flat local scale instead.
    const at = localProject(map, centre, (cellEdgeLengthAvg(res) * 3.2));
    const c = map.ctx;
    c.beginPath();
    ring.forEach((p, i) => (i ? c.lineTo(...at(p)) : c.moveTo(...at(p))));
    c.closePath();
    c.fillStyle = 'rgba(255,200,90,0.7)';
    c.fill();
    c.strokeStyle = '#fff';
    c.lineWidth = 1.5;
    c.stroke();
  });

  stage.slider('Resolution', { min: 0, max: 30, step: 1, value: res, onInput: show });
  show(0);
  if (stage.preview) stage.every(1000, (i) => show(i % 31));

  // Ease the zoom (in ground-width terms) so each resolution glides into view.
  let km = WIDEST_KM;
  let cx = 2.35;
  let cy = 48.85;
  stage.frame((_t, dt) => {
    const k = 1 - Math.exp(-dt * 5);
    km *= Math.pow(target.km / km, k);
    cx += (target.c[0] - cx) * k;
    cy += (target.c[1] - cy) * k;
    map.view([cx, cy], km);
  });
  return stage.dispose;
};

export default mount;
