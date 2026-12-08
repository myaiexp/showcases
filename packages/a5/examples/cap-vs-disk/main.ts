// A sphericalCap sized like a gridDisk: round by distance vs stepped by hops
import { cellToBoundary, cellToLonLat, count, gridDisk, lonLatToCell, sphericalCap, uncompact } from 'a5-js';
import { geoCircle } from 'd3-geo';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const RESOLUTION = 10;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Green: in both. Blue: only the gridDisk. Orange: only the sphericalCap. Click to move the centre.' });
  const map = createMap(stage, { center: city('Rome'), km: 90 });

  let centre = lonLatToCell(city('Rome'), RESOLUTION);
  let k = 5;
  let scale = 1;
  let shared: LonLat[][] = [];
  let diskOnly: LonLat[][] = [];
  let capOnly: LonLat[][] = [];
  let metres = 0;

  const update = (): void => {
    const disk = gridDisk(centre, k);
    // Find the radius whose cap holds as many cells as the disk (counts only grow with the radius).
    let lo = 0;
    let hi = 60_000;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      if (count(sphericalCap(centre, mid)) < count(disk)) lo = mid;
      else hi = mid;
    }
    metres = hi * scale;
    const cap = sphericalCap(centre, metres);
    const diskCells = new Set(uncompact(disk));
    const capCells = new Set(uncompact(cap));
    const ring = (ids: Iterable<bigint>): LonLat[][] => Array.from(ids, (c) => cellToBoundary(c));
    shared = ring([...diskCells].filter((c) => capCells.has(c)));
    diskOnly = ring([...diskCells].filter((c) => !capCells.has(c)));
    capOnly = ring([...capCells].filter((c) => !diskCells.has(c)));
    stage.say(`gridDisk k=${k}: ${count(disk)} cells. sphericalCap ${(metres / 1000).toFixed(1)} km: ${count(cap)} cells`);
    stage.info(`gridDisk(centre, ${k}) → ${count(disk)} cells\nsphericalCap(centre, ${Math.round(metres)}) → ${count(cap)} cells\ndisk-only ${diskOnly.length}, cap-only ${capOnly.length}, shared ${shared.length}`);
    map.view(cellToLonLat(centre), Math.max(20, k * 15));
  };

  map.render(() => {
    const style = { stroke: 'rgba(10,15,25,0.65)', width: 0.7 };
    map.cells(shared, { ...style, fill: 'rgba(110,210,140,0.6)' });
    map.cells(diskOnly, { ...style, fill: 'rgba(80,150,255,0.8)' });
    map.cells(capOnly, { ...style, fill: 'rgba(255,150,60,0.8)' });
    map.shape(geoCircle().center(cellToLonLat(centre)).radius(metres / 111195)(), { stroke: 'rgba(255,255,255,0.8)', width: 1.2, dash: [5, 4] });
  });

  stage.slider('Disk k (hops)', { min: 1, max: 10, step: 1, value: k, onInput: (v) => ((k = v), update()) });
  stage.slider('Cap radius ×', { min: 0.6, max: 1.4, step: 0.05, value: scale, onInput: (v) => ((scale = v), update()) });
  map.onClick((at) => ((centre = lonLatToCell(at, RESOLUTION)), update()));
  update();
  if (stage.preview) stage.every(900, (i) => ((k = [2, 3, 4, 5, 6, 5, 4, 3][i % 8]!), update()));
  return stage.dispose;
};

export default mount;
