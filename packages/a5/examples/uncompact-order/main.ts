// uncompact output is sorted: a line through it runs block by block
import { cellToBoundary, cellToLonLat, count, isCompactionMarker, polygonToCells, uncompact, union } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { countryPolygons } from '../../shared/world.ts';

const RES = 8;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'One colour per stored parent: all its children come out together, as a contiguous block.' });
  const map = createMap(stage, { center: [-8, 39.6], km: stage.preview ? 900 : 780 });

  const covering = countryPolygons('Portugal').map((p) => polygonToCells(p, RES)).reduce((a, b) => union(a, b));
  const marker = covering[covering.length - 1]!;
  const stored = Array.from(covering).filter((c) => !isCompactionMarker(c));
  const output = uncompact(covering);

  // Each stored parent expands to one block of the output; the blocks follow each other in order.
  const blocks = stored.map((p) => Array.from(uncompact([p, marker])));
  const sorted = output.every((c, i) => i === 0 || output[i - 1]! < c);
  const same = blocks.flat().every((c, i) => c === output[i]);
  const centres = blocks.map((b) => b.map((c) => cellToLonLat(c)));
  const rings = blocks.map((b) => b.map((c) => cellToBoundary(c)));
  const total = output.length;

  let head = 0;
  map.render(() => {
    let seen = 0;
    let prev: LonLat | null = null;
    blocks.forEach((b, i) => {
      if (seen >= head) return;
      const n = Math.min(b.length, Math.ceil(head - seen));
      seen += b.length;
      const hue = (i * 47) % 360;
      map.cells(rings[i]!.slice(0, n), { fill: `hsla(${hue}, 75%, 55%, 0.5)`, stroke: 'rgba(10,15,25,0.5)', width: 0.5 });
      // The line joins the last cell of the previous block to this block's first cell, then follows the block.
      const pts = centres[i]!.slice(0, n);
      map.line(prev ? [prev, ...pts] : pts, { stroke: `hsl(${hue}, 90%, 78%)`, width: 1.8 });
      prev = centres[i]![n - 1] ?? prev;
    });
    const at = Math.min(total, Math.floor(head));
    stage.say(`cell ${at} of ${count(covering)}: ${blocks.length} blocks from ${stored.length} stored cells`);
    stage.info(`uncompact(covering) → ${total} cells, strictly ascending: ${sorted}\nconcatenating uncompact([parent, marker]) per stored cell gives the same list: ${same}\nblock sizes: ${blocks.map((b) => b.length).slice(0, 14).join(', ')}${blocks.length > 14 ? ', …' : ''}`);
  });

  let hold = 0;
  stage.frame((_t, dt) => {
    head += dt * total * 0.18;
    if (head > total) hold += dt;
    if (hold > 2.2) {
      hold = 0;
      head = 0;
    }
    map.redraw();
  });
  return stage.dispose;
};

export default mount;
