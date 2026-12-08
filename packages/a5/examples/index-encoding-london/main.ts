// London's cell ID at any resolution: origin, quintant, curve bits and tag
import { getResolution, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { bitStrip } from '../../shared/bits.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const BLUE = '#5aa0ff';
const GREEN = '#6fd49a';
const PINK = '#ff6f91';
const GREY = '#2a3a52';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'Blue: origin or quintant (top 6 bits). Green: the curve position. Pink: the resolution tag, then zeros.' });
  const box = document.createElement('div');
  box.style.cssText = `display:flex;flex-direction:column;justify-content:center;gap:${stage.preview ? 8 : 14}px;height:100%;padding:0 4px;box-sizing:border-box;color:#cfd8e3;font:${stage.preview ? 11 : 13}px/1.55 ui-monospace,monospace`;
  const title = document.createElement('div');
  title.style.cssText = `text-align:center;color:#fff;font-size:${stage.preview ? 16 : 22}px;letter-spacing:1px`;
  box.append(title);
  stage.root.append(box);
  const strip = bitStrip(box, stage.width);
  const lines = document.createElement('div');
  lines.style.cssText = 'padding:0 8px;white-space:pre-wrap';
  box.append(lines);

  let res = 5;
  const update = (): void => {
    const id = lonLatToCell(city('London'), res);
    // Where the tag sits: bit 57 for resolution 0, 56 for resolution 1, then 2 bits lower per level (59 - 2r).
    const tagBit = res === 0 ? 57 : res === 1 ? 56 : 59 - 2 * res;
    const top = Number(id >> 58n); // origin id at resolution 0, quintant 5 × origin + k from resolution 1
    const curveBits = res < 2 ? 0 : 2 * (res - 1);
    const curve = curveBits ? (id >> BigInt(tagBit + 1)) & ((1n << BigInt(curveBits)) - 1n) : 0n;
    strip.set(id, (bit) => (bit >= 58 ? BLUE : bit > tagBit ? (res >= 2 ? GREEN : GREY) : bit === tagBit ? PINK : GREY));
    title.textContent = `0x${id.toString(16).padStart(16, '0')}`;
    const top6 = top.toString(2).padStart(6, '0');
    const part = res === 0 ? `origin = ${top6} = ${top}` : `quintant = ${top6} = ${top} = 5 × ${Math.floor(top / 5)} + ${top % 5}  (origin ${Math.floor(top / 5)}, segment ${top % 5})`;
    lines.textContent = stage.preview
      ? `${part}\ncurve ${curveBits ? curve.toString(2).padStart(curveBits, '0') : '(none)'}`
      : `London at resolution ${res}  (getResolution → ${getResolution(id)})\n${part}\ncurve value: ${curveBits ? `${curve.toString(2).padStart(curveBits, '0')} (${curveBits} bits)` : 'none before resolution 2'}\ntag: a 1 at bit ${tagBit}, ${tagBit} zeros below it`;
    stage.say(`London, resolution ${res}: ${part.split('  ')[0]}`);
    stage.info(`lonLatToCell([-0.1276, 51.5074], ${res}) → 0x${id.toString(16)}`);
  };

  stage.slider('Resolution', { min: 0, max: 29, step: 1, value: res, onInput: (v) => ((res = v), update()) });
  update();
  if (stage.preview) stage.every(1500, (i) => ((res = [0, 1, 5, 12][i % 4]!), update()));
  return stage.dispose;
};

export default mount;
