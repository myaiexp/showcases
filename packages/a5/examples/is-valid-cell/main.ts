// isValidCell on a list of 64-bit values, plus a box to try your own hex value
import { getResolution, hexToU64, isCompactionMarker, isValidCell, lonLatToCell, u64ToHex } from 'a5-js';
import type { Mount } from '@/types.ts';
import { rng } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Type a hex value (up to 16 digits) to test it. A cell is valid; the marker and unused tags are not.' });

  const rand = rng(5);
  const random = (): bigint => (BigInt(Math.floor(rand() * 2 ** 32)) << 32n) | BigInt(Math.floor(rand() * 2 ** 32));
  // Random 64-bit values are valid about half the time (any odd one is a resolution 30 cell): draw until one is not.
  const invalid = (): bigint => {
    let v = random();
    while (isValidCell(v)) v = random();
    return v;
  };
  const samples: [string, bigint][] = [
    ['a cell, res 10', lonLatToCell(city('Paris'), 10)],
    ['a cell, res 0', lonLatToCell(city('Paris'), 0)],
    ['a cell, res 30', lonLatToCell(city('Paris'), 30)],
    ['the world cell', 0n],
    ['compaction marker, res 10', 0xf00a000000000040n],
    ['docs: quintant 63 at res 1', hexToU64('fd00000000000000')],
    ['all bits set (a res 30 cell)', 0xffffffffffffffffn],
    ['a random value', random()],
    ['another random value', invalid()],
  ];

  const list = document.createElement('div');
  list.style.cssText = `display:grid;grid-template-columns:${stage.preview ? '1fr auto' : '1.3fr 1.1fr auto'};gap:${stage.preview ? 2 : 6}px 10px;align-content:start;
    padding:${stage.preview ? 6 : 12}px;font:${stage.preview ? 11 : 13}px/1.35 ui-monospace,monospace;color:#cfd8e3;height:100%;box-sizing:border-box`;
  stage.root.append(list);

  const rows: HTMLElement[][] = [];
  const addRow = (label: string, v: bigint): HTMLElement[] => {
    const a = document.createElement('span');
    a.textContent = label;
    a.style.cssText = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    const b = document.createElement('span');
    b.textContent = `0x${u64ToHex(v).padStart(16, '0')}`;
    const c = document.createElement('span');
    const ok = isValidCell(v);
    // The verdict, and what else is known about the value when it is not a cell.
    c.textContent = ok ? `valid, res ${getResolution(v)}` : isCompactionMarker(v) ? 'marker, not a cell' : 'invalid';
    c.style.cssText = `font-weight:700;color:${ok ? '#6fd49a' : '#ff8a7a'};text-align:right;white-space:nowrap`;
    list.append(...(stage.preview ? [a, c] : [a, b, c]));
    return [a, b, c];
  };
  samples.forEach(([label, v]) => rows.push(addRow(label, v)));
  const mine = stage.preview ? null : addRow('your value', 0n);

  const test = (hex: string): void => {
    if (!mine) return;
    let v = 0n;
    let note = '';
    try {
      v = hexToU64(hex.trim().replace(/^0x/i, '') || '0');
    } catch {
      note = 'not hex';
    }
    mine[1]!.textContent = note || `0x${u64ToHex(v).padStart(16, '0')}`;
    const ok = !note && isValidCell(v);
    mine[2]!.textContent = note || (ok ? `valid, res ${getResolution(v)}` : isCompactionMarker(v) ? 'marker, not a cell' : 'invalid');
    mine[2]!.style.color = ok ? '#6fd49a' : '#ff8a7a';
    stage.info(`isValidCell(hexToU64('${hex.trim()}')) → ${ok}\nisCompactionMarker → ${!note && isCompactionMarker(v)}`);
  };
  stage.text('Hex value', { value: 'fd00000000000000', size: 20, onChange: test });
  test('fd00000000000000');

  // A scanning highlight tells each value apart in a card, which has no input.
  const mark = (i: number): void => {
    rows.forEach((r, j) => r.forEach((s) => (s.style.background = i === j ? 'rgba(255,255,255,0.12)' : '')));
    const [label, v] = samples[i]!;
    if (!stage.preview) stage.say(`isValidCell(${label}) → ${isValidCell(v)}`);
  };
  mark(0);
  stage.every(stage.preview ? 900 : 1500, (i) => mark(i % samples.length));
  return stage.dispose;
};

export default mount;
