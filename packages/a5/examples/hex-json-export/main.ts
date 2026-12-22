// Aggregates as JSON keyed by u64ToHex, read back with hexToU64 to draw
import { cellToBoundary, hexToU64, lonLatToCell, u64ToHex } from 'a5-js';
import type { Mount } from '@/types.ts';
import { seeded } from '@/random.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { cluster } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const RES = 15;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Synthetic points are counted per cell, written as JSON with hex IDs, then parsed and drawn from that JSON alone.' });
  const map = createMap(stage, { center: city('Paris'), km: stage.preview ? 3 : 3.6 });

  // 1. Count synthetic points per cell, as the recipe's GROUP BY does.
  const rand = seeded(9);
  const points: LonLat[] = [
    ...cluster(rand, [2.3522, 48.8566], 0.5, 500),
    ...cluster(rand, [2.3438, 48.8606], 0.25, 300),
    ...cluster(rand, [2.3601, 48.8529], 0.3, 250),
  ];
  const counts = new Map<bigint, number>();
  for (const p of points) {
    const id = lonLatToCell(p, RES);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  // 2. JSON has no 64-bit integers, so each ID goes out as a 16-digit hex string (printf('%016x') in the recipe).
  const rows = [...counts].sort((a, b) => b[1] - a[1]).map(([id, count]) => ({ a5: u64ToHex(id).padStart(16, '0'), count }));
  const json = JSON.stringify(rows);

  // 3. Everything below is drawn from the JSON text only: parse, then hexToU64 back to a cell.
  const parsed = JSON.parse(json) as { a5: string; count: number }[];
  const cells = parsed.map((r) => ({ ring: cellToBoundary(hexToU64(r.a5)), count: r.count }));
  const max = parsed[0]!.count;

  const panel = document.createElement('pre');
  panel.style.cssText = `position:absolute;right:6px;top:6px;margin:0;width:${stage.preview ? 150 : 270}px;padding:5px 7px;background:rgba(8,14,24,0.85);border-radius:6px;
    font:${stage.preview ? 8.5 : 11.5}px/1.55 ui-monospace,monospace;color:#cfd8e3;pointer-events:none;overflow:hidden;white-space:pre`;
  stage.root.append(panel);

  let at = 0;
  const show = (i: number): void => {
    at = i;
    const shownRows = stage.preview ? 6 : 9;
    const first = Math.max(0, Math.min(parsed.length - shownRows, i - 2));
    panel.textContent = parsed.slice(first, first + shownRows).map((r, k) => `${first + k === i ? '>' : ' '}{"a5":"${stage.preview ? `${r.a5.slice(0, 8)}…` : r.a5}","count":${r.count}}`).join('\n');
    stage.say(`${parsed.length} JSON rows; row ${i}: ${parsed[i]!.a5.slice(0, 8)}… → ${parsed[i]!.count}`);
    stage.info(`JSON.stringify → ${json.length} characters for ${parsed.length} rows (${parsed.length * 12} bytes as 8-byte IDs + 4-byte counts)\nrow ${i}: hexToU64('${parsed[i]!.a5}') → cell → cellToBoundary`);
    map.redraw();
  };

  map.render(() => {
    const t = (n: number): number => Math.min(1, n / Math.max(1, max * 0.7));
    cells.forEach((c) => map.cell(c.ring, { fill: `hsla(${220 - t(c.count) * 220}, 80%, ${40 + t(c.count) * 15}%, 0.75)`, stroke: 'rgba(10,15,25,0.35)', width: 0.4 }));
    map.cell(cells[at]!.ring, { stroke: '#fff', width: 2.5 });
  });

  stage.slider('JSON row', { min: 0, max: parsed.length - 1, step: 1, value: 0, onInput: show });
  show(0);
  if (stage.preview) stage.every(600, (i) => show(i % Math.min(parsed.length, 40)));
  return stage.dispose;
};

export default mount;
