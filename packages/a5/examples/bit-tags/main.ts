// The tag of a 64-bit value (value & -value) and what it says the value is
import { getResolution, isCompactionMarker, isValidCell, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { bitStrip } from '../../shared/bits.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

/** The tag table from the docs: how many zeros follow the last 1, and what that means. */
function interpret(value: bigint, zeros: number): string {
  if (value === 0n) return 'world cell (resolution -1): 64 zeros, no room for a 1';
  if (zeros === 57) return 'cell at resolution 0';
  if (zeros === 56) return 'cell at resolution 1';
  if (zeros % 2 === 1 && zeros <= 55) return `cell at resolution ${(59 - zeros) / 2} (bit 59 - 2r)`;
  if (zeros === 4 || zeros === 2 || zeros === 0) return 'cell at resolution 30 (virtual 66-bit layout)';
  if (zeros === 6) return 'compaction marker (quintant 60)';
  return 'not used: not a valid A5 value';
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Pink: the tag, a 1 followed by zeros. Blue: the bits above it, which the tag says how to read.' });
  const paris = city('Paris');
  const samples: [string, bigint][] = [
    ['resolution 0 cell', lonLatToCell(paris, 0)],
    ['resolution 1 cell', lonLatToCell(paris, 1)],
    ['resolution 2 cell', lonLatToCell(paris, 2)],
    ['resolution 10 cell', lonLatToCell(paris, 10)],
    ['resolution 29 cell', lonLatToCell(paris, 29)],
    ['resolution 30 cell', lonLatToCell(paris, 30)],
    ['the world cell', 0n],
    ['compaction marker', 0xf00a000000000040n],
    ['unused: 8 zeros', 0x100n],
    ['unused: 60 zeros', 1n << 60n],
  ];

  const box = document.createElement('div');
  box.style.cssText = `display:flex;flex-direction:column;justify-content:center;gap:${stage.preview ? 8 : 14}px;height:100%;padding:0 4px;box-sizing:border-box;color:#cfd8e3;font:${stage.preview ? 11 : 13}px/1.5 ui-monospace,monospace`;
  const title = document.createElement('div');
  title.style.cssText = `text-align:center;color:#fff;font-size:${stage.preview ? 16 : 22}px;letter-spacing:1px`;
  box.append(title);
  stage.root.append(box);
  const strip = bitStrip(box, stage.width);
  const lines = document.createElement('div');
  lines.style.cssText = 'padding:0 8px;white-space:pre-wrap';
  box.append(lines);

  let pick = 3;
  const update = (): void => {
    const [label, value] = samples[pick]!;
    const tag = value & -value; // two's complement: only the lowest set bit survives
    const zeros = value === 0n ? 64 : tag.toString(2).length - 1;
    title.textContent = `0x${value.toString(16).padStart(16, '0')}`;
    strip.set(value, (bit) => (value === 0n ? '#2a3a52' : bit === zeros ? '#ff6f91' : bit < zeros ? '#3a4a60' : '#5aa0ff'));
    const meaning = interpret(value, zeros);
    lines.textContent = stage.preview ? `${label}: ${zeros} zeros\n${meaning}` : `${label}\nvalue & -value = 2^${value === 0n ? '(none)' : zeros}   tag value (trailing zeros) = ${zeros}\n${meaning}\n` +
      `isValidCell → ${isValidCell(value)}   isCompactionMarker → ${isCompactionMarker(value)}${isValidCell(value) ? `   getResolution → ${getResolution(value)}` : ''}`;
    stage.say(`${label}: tag ${zeros}`);
    stage.info(`value & -value isolates the tag bit; the number of zeros below it is the tag value (${zeros})`);
  };

  stage.select('Value', { options: samples.map(([l], i) => ({ value: i, label: l })), value: pick, onChange: (v) => ((pick = v), update()) });
  update();
  if (stage.preview) stage.every(900, (i) => ((pick = i % samples.length), update()));
  return stage.dispose;
};

export default mount;
