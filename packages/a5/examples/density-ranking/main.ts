// The a5-vs-h3 method: top cells worth 10 km² per city, summed and ranked
import { cellArea, cellToBoundary, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { seeded } from '@/random.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { cluster } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';
import { CITIES, city, type City } from '../../shared/world.ts';

const RES = 14; // about 0.13 km² per cell
const TARGET_M2 = 10e6; // 10 km² of the densest cells in each city

// Synthetic listings: how many, and how widely they spread (km), per city. Not real data.
const SPEC: Partial<Record<City, [number, number]>> = {
  Paris: [2400, 5], Tokyo: [3600, 8], Lagos: [1800, 4], 'Mexico City': [2800, 7],
  Sydney: [1400, 5], Cairo: [2200, 4.5], 'New York': [3200, 4], Mumbai: [2600, 3],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Synthetic listings. Gold: the densest cells that add up to 10 km². Their counts, summed, rank the cities.' });
  const map = createMap(stage, { center: city('Paris'), km: 14 });

  // Every cell has the same area, so "cells worth 10 km²" is one fixed number for every city.
  const topN = Math.ceil(TARGET_M2 / cellArea(RES));
  const rand = seeded(42);
  const names = Object.keys(SPEC) as City[];
  const data = names.map((name) => {
    const [n, spread] = SPEC[name]!;
    const counts = new Map<bigint, number>();
    for (const p of cluster(rand, CITIES[name], spread, stage.preview ? n / 2 : n)) {
      const id = lonLatToCell(p, RES);
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    const sorted = [...counts].sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, topN);
    return { name, spread, top, rest: sorted.slice(topN), density: top.reduce((s, [, c]) => s + c, 0) };
  });
  const ranked = [...data].sort((a, b) => b.density - a.density);
  const maxDensity = ranked[0]!.density;

  const panel = document.createElement('div');
  panel.style.cssText = `position:absolute;left:6px;top:6px;width:${stage.preview ? 124 : 210}px;padding:5px 6px;background:rgba(8,14,24,0.82);border-radius:6px;
    font:${stage.preview ? 9 : 12}px/1.5 ui-monospace,monospace;color:#cfd8e3;pointer-events:none`;
  stage.root.append(panel);

  let shown = 0;
  let rings: { top: LonLat[][]; rest: LonLat[][] } = { top: [], rest: [] };
  const show = (i: number): void => {
    shown = i;
    const d = ranked[i]!;
    rings = { top: d.top.map(([id]) => cellToBoundary(id)), rest: d.rest.map(([id]) => cellToBoundary(id)) };
    panel.replaceChildren(
      ...ranked.map((r, j) => {
        const row = document.createElement('div');
        row.style.cssText = `display:flex;gap:6px;align-items:center;${j === i ? 'color:#fff;font-weight:700' : ''}`;
        const bar = document.createElement('span');
        bar.style.cssText = `display:inline-block;height:${stage.preview ? 5 : 8}px;width:${(r.density / maxDensity) * (stage.preview ? 50 : 90)}px;background:${j === i ? '#f2c14e' : '#6f89a8'}`;
        const label = document.createElement('span');
        label.textContent = `${j + 1} ${r.name}`;
        label.style.cssText = 'flex:1;white-space:nowrap;overflow:hidden';
        row.append(label, bar);
        return row;
      }),
    );
    stage.say(`#${i + 1} ${d.name}: ${d.density} listings in its top ${topN} cells (10 km²)`);
    stage.info(`N = ceil(10 km² / cellArea(${RES})) = ${topN} cells, the same for every city\n${ranked.map((r, j) => `${j + 1}. ${r.name.padEnd(12)} ${r.density}`).join('\n')}`);
    map.view(CITIES[d.name], Math.max(5, d.spread * 4));
  };

  map.render(() => {
    map.cells(rings.rest, { fill: 'rgba(110,150,210,0.28)', stroke: 'rgba(10,15,25,0.2)', width: 0.3 });
    map.cells(rings.top, { fill: 'rgba(255,200,80,0.85)', stroke: 'rgba(40,30,0,0.5)', width: 0.4 });
  });

  stage.select('City', { options: ranked.map((r, i) => ({ value: i, label: `${i + 1}. ${r.name}` })), value: 0, onChange: show });
  show(0);
  if (stage.preview) stage.every(1500, (i) => show(i % ranked.length));
  return stage.dispose;
};

export default mount;
