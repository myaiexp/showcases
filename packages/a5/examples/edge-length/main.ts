// cellEdgeLengthAvg against one cell's real edge lengths
import { cellEdgeLengthAvg, cellToBoundary, cellToLonLat, lonLatToCell } from 'a5-js';
import { geoDistance } from 'd3-geo';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { localProject } from './local.ts';
import { CITIES, city, type City } from '../../shared/world.ts';

const EARTH_M = 6371008.8;
const fmt = (m: number): string => (m >= 1000 ? `${(m / 1000).toFixed(m >= 1e5 ? 0 : 2)} km` : m >= 1 ? `${m.toFixed(2)} m` : `${(m * 100).toFixed(1)} cm`);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each edge is coloured by how far it is from cellEdgeLengthAvg: blue shorter, orange longer.' });
  const map = createMap(stage, { center: city('Paris'), km: 20 });

  let res = 10;
  let place: City = 'Paris';
  let vertices: LonLat[] = [];
  let centre: LonLat = city('Paris');

  const update = (): void => {
    const cell = lonLatToCell(city(place), res);
    // One straight segment per edge, so the ring is five vertices and the first one repeated.
    vertices = cellToBoundary(cell, { segments: 1 });
    const avg = cellEdgeLengthAvg(res);
    const edges = vertices.slice(0, -1).map((v, i) => geoDistance(v, vertices[i + 1]!) * EARTH_M);
    const mean = edges.reduce((a, b) => a + b, 0) / edges.length;
    const dev = edges.map((e) => (e / avg - 1) * 100);
    stage.say(`${place}, resolution ${res}: average ${fmt(avg)}, edges ${fmt(Math.min(...edges))} to ${fmt(Math.max(...edges))}`);
    stage.info(
      `cellEdgeLengthAvg(${res}) = ${avg.toFixed(2)} m\nmeasured with d3-geo geoDistance between the cell's vertices:\n` +
        edges.map((e, i) => `  edge ${i + 1}: ${e.toFixed(2)} m  (${dev[i]! >= 0 ? '+' : ''}${dev[i]!.toFixed(1)}%)`).join('\n') +
        `\nmean of the five: ${mean.toFixed(2)} m`,
    );
    centre = cellToLonLat(cell);
    map.view(centre, Math.max(0.03, (avg / 1000) * 3.6));
  };

  map.render(() => {
    const avg = cellEdgeLengthAvg(res);
    // d3-geo drops shapes under ~6 m, so cells that small are drawn on a flat local scale instead.
    const small = res >= 18;
    const at = small ? localProject(map, centre, avg * 3.6) : null;
    const c = map.ctx;
    if (!small) map.cell(vertices, { fill: 'rgba(255,255,255,0.08)' });
    for (let i = 0; i < vertices.length - 1; i++) {
      const a = vertices[i]!;
      const b = vertices[i + 1]!;
      const m = geoDistance(a, b) * EARTH_M;
      const d = (m / avg - 1) * 100;
      const colour = d >= 0 ? 'rgb(255,160,70)' : 'rgb(90,170,255)';
      const text = stage.preview ? `${d >= 0 ? '+' : ''}${d.toFixed(0)}%` : `${fmt(m)} (${d >= 0 ? '+' : ''}${d.toFixed(0)}%)`;
      const mid: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (at) {
        c.beginPath();
        c.moveTo(...at(a));
        c.lineTo(...at(b));
        c.strokeStyle = colour;
        c.lineWidth = 4;
        c.stroke();
        c.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
        c.textAlign = 'center';
        c.fillStyle = '#e5e9f0';
        c.fillText(text, ...at(mid));
      } else {
        map.line([a, b], { stroke: colour, width: 4 });
        map.label(mid, text, { align: 'center', size: stage.preview ? 10 : 12 });
      }
    }
    if (!small) for (const v of vertices) map.dot(v, 3, '#fff');
  });

  stage.slider('Resolution', { min: 4, max: 26, step: 1, value: res, onInput: (v) => ((res = v), update()) });
  stage.select<City>('Place', {
    options: (Object.keys(CITIES) as City[]).map((c) => ({ value: c, label: c })),
    value: place,
    onChange: (v) => ((place = v), update()),
  });
  update();
  if (stage.preview) {
    const places: City[] = ['Paris', 'Tokyo', 'Lima', 'Anchorage', 'Cape Town', 'Singapore'];
    stage.every(1300, (i) => {
      place = places[i % places.length]!;
      res = 8 + ((i * 5) % 12);
      update();
    });
  }
  return stage.dispose;
};

export default mount;
