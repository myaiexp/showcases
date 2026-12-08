// A gliding point's cell ID as 64 coloured bits, decoded by hand
import { cellToBoundary, cellEdgeLengthAvg, getResolution, lonLatToCell, u64ToHex } from 'a5-js';
import type { Mount } from '@/types.ts';
import { bitStrip } from '../../shared/bits.ts';
import { createMap, ll } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const COLORS = { quintant: '#4aa3ff', curve: '#7bd88f', tag: '#ff5fa2', zeros: '#59606f' };

// Index encoding: bits 63-58 are the quintant, the lowest set bit sits at the tag.
// Resolution 0 has it at bit 57, resolution 1 at bit 56, resolution r >= 2 at bit 59 - 2r.
function decode(v: bigint) {
  let low = 0;
  while (((v >> BigInt(low)) & 1n) === 0n) low++;
  const res = low === 57 ? 0 : low === 56 ? 1 : (59 - low) / 2;
  const tagTop = res === 1 ? 57 : low; // the tag is a bit pair: '10' (res 0, 2+) or '01' (res 1)
  const curveBits = 57 - tagTop;
  const curve = curveBits ? (v >> BigInt(tagTop + 1)) & ((1n << BigInt(curveBits)) - 1n) : 0n;
  const quintant = Number(v >> 58n);
  return { res, tagTop, curveBits, curve, quintant, origin: Math.floor(quintant / 5), segment: quintant % 5 };
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Raise the resolution: curve bits are added in front of the tag, nothing else moves.' });
  const map = createMap(stage, { center: city('Paris'), drag: false });

  const dock = document.createElement('div');
  dock.style.cssText = `position:absolute;left:0;right:0;${stage.preview ? 'top' : 'bottom'}:0;padding:3px 0;background:rgba(11,18,32,0.88)`;
  const legend = document.createElement('div');
  legend.style.cssText = `display:flex;justify-content:center;gap:10px;font:${stage.preview ? 9 : 12}px ui-monospace,monospace;padding-bottom:3px`;
  for (const [name, color] of Object.entries(COLORS)) {
    const s = document.createElement('span');
    s.textContent = name;
    s.style.color = color;
    legend.append(s);
  }
  dock.append(legend);
  stage.root.append(dock);
  const strip = bitStrip(dock, stage.width);

  let res = 6;
  let at = ll(2.35, 48.85);
  let heading = 0.7;
  let clock = 0;
  let cell = lonLatToCell(at, res);

  const refresh = (): void => {
    cell = lonLatToCell(at, res);
    const d = decode(cell);
    strip.set(cell, (bit) =>
      bit >= 58 ? COLORS.quintant : bit >= d.tagTop - 1 && bit <= d.tagTop ? COLORS.tag : bit > d.tagTop ? COLORS.curve : COLORS.zeros,
    );
    stage.say(`resolution ${res}: ${d.curveBits} curve bits`);
    stage.info(
      `lonLatToCell(point, ${res}) → 0x${u64ToHex(cell)}\n` +
        `bits 63–58 quintant ${d.quintant} = 5 × origin ${d.origin} + segment ${d.segment}\n` +
        `curve: ${d.curveBits} bits = ${d.curveBits ? d.curve.toString(2).padStart(d.curveBits, '0') : '(none)'}\n` +
        `tag at bit ${d.tagTop}, decoded resolution ${d.res}, getResolution(cell) = ${getResolution(cell)}`,
    );
  };

  map.render(() => {
    map.cell(cellToBoundary(cell), { fill: 'rgba(255,190,70,0.5)', stroke: '#ffd27a', width: 2 });
    map.dot(at, 4, '#fff', '#0b1220');
  });

  stage.slider('resolution', { min: 1, max: 16, step: 1, value: res, onInput: (v) => ((res = v), refresh()) });
  if (stage.preview) stage.every(3200, (i) => ((res = [3, 5, 7, 9][i % 4]!), refresh()));
  stage.frame((_t, dt) => {
    clock += dt;
    // Glide about half a cell per second, so the cell changes every few seconds at any resolution.
    const km = cellEdgeLengthAvg(res) / 1000;
    heading += dt * (0.6 * Math.sin(clock * 0.37) + 0.3);
    const lat = Math.max(-75, Math.min(75, at[1] + (dt * 0.5 * km * Math.cos(heading)) / 111.32));
    const lon = at[0] + (dt * 0.5 * km * Math.sin(heading)) / (111.32 * Math.cos((lat * Math.PI) / 180));
    at = ll(((lon + 540) % 360) - 180, lat);
    const before = cell;
    if (lonLatToCell(at, res) !== before || clock < dt * 2) refresh();
    map.view(at, Math.min(40000, km * 4.5));
  });
  refresh();
  return stage.dispose;
};

export default mount;
