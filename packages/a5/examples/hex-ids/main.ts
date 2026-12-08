// u64ToHex and hexToU64: cell IDs as JSON-safe strings, and a hex input
import { cellEdgeLengthAvg, cellToBoundary, cellToLonLat, getResolution, hexToU64, isValidCell, lonLatToCell, u64ToHex } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city, type City } from '../../shared/world.ts';

const TOUR: City[] = ['Paris', 'Tokyo', 'Lima', 'Cairo', 'Sydney'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Paste or edit a hex ID. Try changing one digit.' });
  const map = createMap(stage, { center: city('Paris'), drag: false });

  let ring: ReturnType<typeof cellToBoundary> = [];
  const tryJson = (value: unknown): string => {
    try {
      return JSON.stringify(value);
    } catch (e) {
      return `${(e as Error).name}: ${(e as Error).message}`;
    }
  };
  const show = (hex: string): void => {
    ring = [];
    let cell: bigint | null = null;
    try {
      cell = hexToU64(hex.trim());
    } catch {
      /* not hex at all, or not a cell: reported below */
    }
    if (cell === null || !isValidCell(cell)) {
      stage.say(`${hex} is not a valid cell`);
      stage.info(`hexToU64('${hex}') → ${cell === null ? 'throws' : `${cell}n, isValidCell → false`}`);
      map.redraw();
      return;
    }
    ring = cellToBoundary(cell);
    map.view(cellToLonLat(cell), Math.min(40000, (cellEdgeLengthAvg(getResolution(cell)) / 1000) * 5));
    stage.say(`${hex} → ${cell}n`);
    stage.info(
      `cell = hexToU64('${hex.trim()}') → ${cell}n, isValidCell → true\n` +
        `JSON.stringify({ cell }) → ${tryJson({ cell })}\n` +
        `JSON.stringify({ cell: u64ToHex(cell) }) → ${tryJson({ cell: u64ToHex(cell) })}\n` +
        `hexToU64(u64ToHex(cell)) === cell → ${hexToU64(u64ToHex(cell)) === cell}`,
    );
    map.redraw();
  };

  map.render(() => map.cell(ring, { fill: 'rgba(255,190,70,0.5)', stroke: '#ffd27a', width: 2 }));
  const start = u64ToHex(lonLatToCell(city('Paris'), 8));
  const box = stage.text('hex ID', { value: start, onChange: show, size: 22 });
  if (stage.preview) {
    stage.every(1600, (i) => show(u64ToHex(lonLatToCell(city(TOUR[i % TOUR.length]!), 3 + (i % 5)))));
  }
  box?.set(start);
  show(start);
  return stage.dispose;
};

export default mount;
