// A parent by bit shifting, compared with cellToParent
import { cellEdgeLengthAvg, cellToBoundary, cellToParent, lonLatToCell, u64ToHex } from 'a5-js';
import type { Mount } from '@/types.ts';
import { bitStrip } from '../../shared/bits.ts';
import { createMap, ll } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';
import { createGlide } from './glide.ts';

const C = { quintant: '#4aa3ff', curve: '#7bd88f', gone: '#ff9d3c', tag: '#ff5fa2', zeros: '#59606f' };

/** Position of the lowest set bit: where the resolution tag starts. */
const lowBit = (v: bigint): number => {
  let i = 0;
  while (((v >> BigInt(i)) & 1n) === 0n) i++;
  return i;
};
// Index encoding, "Hierarchical Relationships": the parent clears the last two curve bits
// (just above the tag) and the tag moves up two places. Valid from resolution 3 up.
const parentByBits = (v: bigint): bigint => {
  const low = BigInt(lowBit(v));
  return (v & ~(7n << low)) | (1n << (low + 2n));
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Orange bits are the last curve step: the parent simply does not have them.' });
  const map = createMap(stage, { center: city('Paris'), drag: false });

  const dock = document.createElement('div');
  dock.style.cssText = `position:absolute;left:0;right:0;${stage.preview ? 'top' : 'bottom'}:0;padding:3px 0;background:rgba(11,18,32,0.88);font:${stage.preview ? 9 : 12}px ui-monospace,monospace;color:#e5e9f0`;
  const caption = (text: string): HTMLDivElement => {
    const d = document.createElement('div');
    d.textContent = text;
    d.style.cssText = 'text-align:center;padding:2px 0';
    dock.append(d);
    return d;
  };
  const childLabel = caption('');
  const childStrip = bitStrip(dock, stage.width);
  const parentLabel = caption('');
  const parentStrip = bitStrip(dock, stage.width);
  stage.root.append(dock);

  const colours = (cell: bigint, lost: boolean) => (bit: number): string => {
    const low = lowBit(cell);
    if (bit >= 58) return C.quintant;
    if (bit === low || bit === low - 1) return C.tag;
    if (bit < low) return C.zeros;
    return lost && bit <= low + 2 ? C.gone : C.curve;
  };

  let res = 7;
  const glide = createGlide(ll(2.35, 48.85));
  let at = glide.at;
  let child = 0n;
  let parent = 0n;
  const refresh = (): void => {
    child = lonLatToCell(at, res);
    parent = parentByBits(child);
    const real = cellToParent(child);
    childStrip.set(child, colours(child, true));
    parentStrip.set(parent, colours(parent, false));
    childLabel.textContent = `resolution ${res}`;
    parentLabel.textContent = `resolution ${res - 1}: ${parent === real ? 'equals cellToParent' : 'DIFFERS'}`;
    stage.say(`by bits ${parent === real ? '=' : '≠'} cellToParent`);
    stage.info(`child   0x${u64ToHex(child)}\nbits    ${u64ToHex(parent)} (clear 2 curve bits, tag up 2)\nparent  0x${u64ToHex(real)} from cellToParent(child)\nsame cell: ${parent === real}`);
    map.redraw();
  };

  map.render(() => {
    map.cell(cellToBoundary(parent), { fill: 'rgba(80,160,235,0.3)', stroke: '#9cc8ff', width: 2 });
    map.cell(cellToBoundary(child), { fill: 'rgba(255,190,70,0.6)', stroke: '#ffd27a', width: 1.5 });
  });
  stage.slider('resolution', { min: 3, max: 14, step: 1, value: res, onInput: (v) => ((res = v), refresh()) });
  if (stage.preview) stage.every(3000, (i) => ((res = [4, 6, 8, 10][i % 4]!), refresh()));
  stage.frame((_t, dt) => {
    const edge = cellEdgeLengthAvg(res) / 1000;
    at = glide.step(dt, edge * 0.5);
    map.view(at, edge * (stage.preview ? 8 : 6.5));
    if (lonLatToCell(at, res) !== child) refresh();
    else map.redraw();
  });
  refresh();
  return stage.dispose;
};

export default mount;
