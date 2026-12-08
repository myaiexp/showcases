// overlaps: two drifting coverings change colour when they share a cell
import { cellToBoundary, count, overlaps, polygonToCells, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { ll } from '../../shared/world.ts';

const RES = 8;

/** A regular polygon of `sides` corners, `r` degrees across, centred on `[lon, lat]` and turned by `turn` radians. */
const shape = (lon: number, lat: number, r: number, sides: number, turn: number): LonLat[] =>
  Array.from({ length: sides }, (_, i) => {
    const a = turn + (i / sides) * Math.PI * 2;
    return ll(lon + (r * Math.cos(a)) / Math.cos((lat * Math.PI) / 180), lat + r * Math.sin(a));
  });

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Two polygons are covered at resolution 8. They turn colour when overlaps() says they share a cell.' });
  const map = createMap(stage, { center: ll(10, 47), km: stage.preview ? 2600 : 2400 });

  let time = 0;
  let paused = false;
  let rings: { a: LonLat[][]; b: LonLat[][]; hit: boolean } = { a: [], b: [], hit: false };

  const update = (): void => {
    const a = polygonToCells(shape(10 - 8 * Math.cos(time * 0.5), 47 + 3 * Math.sin(time * 0.8), 4.5, 5, time * 0.4), RES);
    const b = polygonToCells(shape(10 + 8 * Math.cos(time * 0.5), 47 - 3 * Math.sin(time * 0.8), 3.8, 4, -time * 0.6), RES);
    const hit = overlaps(a, b); // both coverings are at resolution 8, so this compares without throwing
    rings = {
      a: Array.from(uncompact(a), (c) => cellToBoundary(c)),
      b: Array.from(uncompact(b), (c) => cellToBoundary(c)),
      hit,
    };
    stage.say(`overlaps(a, b) → ${hit}   (${count(a)} and ${count(b)} cells)`);
    stage.info(`a = polygonToCells(pentagon, ${RES}) → ${count(a)} cells\nb = polygonToCells(square, ${RES}) → ${count(b)} cells\noverlaps(a, b) → ${hit}`);
    map.redraw();
  };

  map.render(() => {
    map.cells(rings.a, { fill: rings.hit ? 'rgba(255,110,80,0.65)' : 'rgba(80,150,255,0.6)', stroke: 'rgba(10,15,25,0.4)', width: 0.4 });
    map.cells(rings.b, { fill: rings.hit ? 'rgba(255,170,60,0.65)' : 'rgba(110,210,150,0.6)', stroke: 'rgba(10,15,25,0.4)', width: 0.4 });
  });

  stage.toggle('Pause', { checked: false, onChange: (v) => (paused = v) });
  stage.every(140, () => {
    if (paused) return;
    time += 0.14;
    update();
  });
  update();
  return stage.dispose;
};

export default mount;
