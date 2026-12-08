// A compacted gridDisk stores far fewer values than the cells it stands for
import { cellToBoundary, cellToLonLat, count, getResolution, gridDisk, isCompactionMarker, lonLatToCell, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const RESOLUTION = 10;
const MAX_K = 14;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Grey: cells the disk stands for. Gold outlines: the values actually stored. Bars: count vs stored length for each k.' });
  const map = createMap(stage, { center: city('Paris'), km: 120 });
  const centre = lonLatToCell(city('Paris'), RESOLUTION);

  // Measure every k once: how many cells the disk means, and how many values it stores.
  const counts: number[] = [];
  const lengths: number[] = [];
  for (let j = 0; j <= MAX_K; j++) {
    const disk = gridDisk(centre, j);
    counts.push(Number(count(disk)));
    lengths.push(disk.length - 1); // minus the compaction marker
  }

  // A small chart canvas over the corner of the scene.
  const cw = stage.preview ? 120 : 220;
  const ch = stage.preview ? 70 : 110;
  const chart = document.createElement('canvas');
  chart.width = cw * 2;
  chart.height = ch * 2;
  chart.style.cssText = `position:absolute;left:6px;top:6px;width:${cw}px;height:${ch}px;pointer-events:none;background:rgba(8,14,24,0.78);border-radius:6px`;
  stage.root.append(chart);
  const g = chart.getContext('2d')!;
  g.scale(2, 2);

  let k = 4;
  let flat: LonLat[][] = [];
  let storedRings: LonLat[][] = [];

  const drawChart = (): void => {
    g.clearRect(0, 0, cw, ch);
    const bw = (cw - 12) / (MAX_K + 1);
    const top = counts[MAX_K]!;
    counts.forEach((n, j) => {
      const x = 6 + j * bw;
      const base = ch - 6;
      g.globalAlpha = j === k ? 1 : 0.45;
      g.fillStyle = '#9fb3c8';
      g.fillRect(x, base - (n / top) * (ch - 14), bw * 0.45, (n / top) * (ch - 14));
      g.fillStyle = '#f2c14e';
      g.fillRect(x + bw * 0.45, base - (lengths[j]! / top) * (ch - 14), bw * 0.45, (lengths[j]! / top) * (ch - 14));
    });
    g.globalAlpha = 1;
  };

  const update = (): void => {
    const disk = gridDisk(centre, k);
    flat = Array.from(uncompact(disk), (c) => cellToBoundary(c));
    storedRings = Array.from(disk).filter((c) => !isCompactionMarker(c)).map((c) => cellToBoundary(c));
    const sizes = [...new Set(Array.from(disk).filter((c) => !isCompactionMarker(c)).map((c) => getResolution(c)))].join(', ');
    stage.say(`k = ${k}: count ${counts[k]} cells, stored ${lengths[k]} values (+ marker)`);
    stage.info(`gridDisk(centre, ${k}) → ${disk.length} values: ${lengths[k]} cells at resolutions ${sizes} + 1 marker\ncount(disk) = ${counts[k]}  → stored is ${((lengths[k]! / counts[k]!) * 100).toFixed(0)}% of the cells it stands for`);
    drawChart();
    map.view(cellToLonLat(centre), Math.max(15, (k + 1) * 11));
  };

  map.render(() => {
    map.cells(flat, { fill: 'rgba(150,175,205,0.4)', stroke: 'rgba(10,15,25,0.4)', width: 0.4 });
    map.cells(storedRings, { stroke: 'rgba(255,205,80,0.95)', width: 1.4 });
  });

  stage.slider('k (hops)', { min: 0, max: MAX_K, step: 1, value: k, onInput: (v) => ((k = v), update()) });
  update();
  if (stage.preview) stage.every(650, (i) => ((k = [1, 2, 4, 6, 8, 11, 14, 9, 5, 3][i % 10]!), update()));
  return stage.dispose;
};

export default mount;
