// One point indexed at resolutions 0 to 20, zooming so its cell stays sized
import { cellArea, cellEdgeLengthAvg, cellToBoundary, count, gridDisk, lonLatToCell, u64ToHex, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

type Ring = ReturnType<typeof cellToBoundary>;
const MAX = 20;
const PERIOD = 28; // seconds for 0 -> 20 -> 0
const fmtArea = (m2: number): string => (m2 >= 1e9 ? `${Math.round(m2 / 1e6).toLocaleString('en')} km²` : m2 >= 1e6 ? `${(m2 / 1e6).toPrecision(3)} km²` : `${m2.toPrecision(3)} m²`);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press pause, then drag the slider to pick a resolution yourself.' });
  const point = city('Paris');
  const map = createMap(stage, { center: point, drag: false });

  // Per resolution: the cell under the point and the cells around it (gridDisk, 1 hop).
  const cache = new Map<number, { id: bigint; centre: Ring; around: Ring[] }>();
  const at = (res: number) => {
    let hit = cache.get(res);
    if (!hit) {
      const id = lonLatToCell(point, res);
      const around = [...uncompact(gridDisk(id, 1))].filter((c) => c !== id).map((c) => cellToBoundary(c));
      hit = { id, centre: cellToBoundary(id), around };
      cache.set(res, hit);
    }
    return hit;
  };

  let zoom = 0; // fractional, so the map zooms smoothly between whole resolutions
  let res = 0;
  const show = (z: number): void => {
    zoom = z;
    res = Math.round(z);
    // Each level halves the edge length, so halving the visible width keeps the cell the same size.
    map.view(point, (cellEdgeLengthAvg(0) / 1000) * 3.2 * 2 ** -z);
    const { id } = at(res);
    stage.say(`Resolution ${res}: one cell is ${fmtArea(cellArea(res))}`);
    stage.info(
      `lonLatToCell(paris, ${res}) → 0x${u64ToHex(id)}\ncellArea(${res}) = ${fmtArea(cellArea(res))}\n` +
        `cellEdgeLengthAvg(${res}) = ${(cellEdgeLengthAvg(res) / 1000).toPrecision(4)} km\ngridDisk(cell, 1) → ${count(gridDisk(id, 1))} cells`,
    );
  };

  map.render(() => {
    const { centre, around } = at(res);
    map.cells(around, { fill: 'rgba(90,150,230,0.35)', stroke: 'rgba(160,200,255,0.8)', width: 1 });
    map.cell(centre, { fill: 'rgba(255,190,70,0.6)', stroke: '#ffd27a', width: 1.5 });
    map.dot(point, 3.5, '#fff', '#0b1220');
  });

  let playing = true;
  let clock = 0;
  const slider = stage.slider('resolution', { min: 0, max: MAX, step: 1, value: 0, onInput: (v) => ((playing = false), setLabel(), show(v)) });
  const play = stage.button('Pause', { onClick: () => ((playing = !playing), setLabel()) });
  const setLabel = (): void => {
    if (play) play.textContent = playing ? 'Pause' : 'Play';
  };
  stage.frame((_t, dt) => {
    if (!playing) return;
    clock += dt;
    show((MAX * (1 - Math.cos((2 * Math.PI * clock) / PERIOD))) / 2);
    slider?.set(res);
  });
  show(zoom);
  return stage.dispose;
};

export default mount;
