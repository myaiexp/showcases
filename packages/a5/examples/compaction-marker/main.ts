// Decoding the compaction marker 0xf0RR000000000040 for resolutions 0–30
import { cellToBoundary, isCompactionMarker, isValidCell, u64ToHex } from 'a5-js';
import type { Mount } from '@/types.ts';
import { bitStrip } from '../../shared/bits.ts';
import { createStage } from '../../shared/stage.ts';

const BLUE = '#5aa0ff';
const AMBER = '#ffb347';
const PINK = '#ff6f91';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Blue: quintant 60, which no cell can have. Amber: the resolution byte. Pink: the tag, a 1 then six zeros.' });
  const box = document.createElement('div');
  box.style.cssText = `display:flex;flex-direction:column;justify-content:center;gap:${stage.preview ? 8 : 14}px;height:100%;padding:0 4px;box-sizing:border-box;color:#cfd8e3;font:${stage.preview ? 11 : 13}px/1.5 ui-monospace,monospace`;
  const hexLine = document.createElement('div');
  hexLine.style.cssText = `text-align:center;letter-spacing:2px;color:#fff;font-size:${stage.preview ? 18 : 26}px`;
  box.append(hexLine);
  stage.root.append(box);
  const strip = bitStrip(box, stage.width);
  const lines = document.createElement('div');
  lines.style.cssText = 'padding:0 8px;white-space:pre-wrap';
  box.append(lines);

  let r = 10;
  const update = (): void => {
    // Quintant 60 in the top six bits, the resolution in the second byte, and the marker tag 1000000 at the bottom.
    const marker = (60n << 58n) | (BigInt(r) << 48n) | 0x40n;
    const tag = marker & -marker; // value & -value isolates the lowest set bit
    hexLine.textContent = `0x${u64ToHex(marker)}`;
    strip.set(marker, (bit) => (bit >= 58 ? BLUE : bit >= 48 && bit < 56 ? AMBER : bit <= 6 ? PINK : '#2a3a52'));
    const decoded = `quintant   = value >> 58n          = ${marker >> 58n}\nresolution = (value >> 48n) & 0xffn = ${(marker >> 48n) & 0xffn}\ntag        = value & -value         = 2^${tag.toString(2).length - 1} (6 zeros follow the 1)`;
    lines.textContent = stage.preview ? decoded.split('\n').slice(0, 2).join('\n') : `${decoded}\nisCompactionMarker → ${isCompactionMarker(marker)}   isValidCell → ${isValidCell(marker)}\ncellToBoundary(marker) → [${cellToBoundary(marker).length === 0 ? '' : '…'}]`;
    stage.say(`resolution ${r}: isCompactionMarker ${isCompactionMarker(marker)}, cellToBoundary → []`);
    stage.info(`compaction marker for resolution ${r}: 0x${u64ToHex(marker)}`);
  };

  stage.slider('Resolution', { min: 0, max: 30, step: 1, value: r, onInput: (v) => ((r = v), update()) });
  update();
  if (stage.preview) stage.every(500, (i) => ((r = i % 31), update()));
  return stage.dispose;
};

export default mount;
