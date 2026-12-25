// Colour modes: colorMode() reinterprets numeric colours as rgb, hsl or hsb with chosen maxes
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Mode = 'rgb' | 'hsl' | 'hsb';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The same three numbers per cell mean something different in each mode.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let mode: Mode = 'hsb';
  stage.select<Mode>('Mode', {
    options: [
      { value: 'hsb', label: 'hsb (360, 100, 100)' },
      { value: 'hsl', label: 'hsl (360, 100, 100)' },
      { value: 'rgb', label: 'rgb (1, 1, 1)' },
    ],
    value: 'hsb',
    onChange: (m) => (mode = m),
  });

  t.draw(() => {
    t.background(0);
    const { cols, rows } = t.grid!;
    const m: Mode = stage.preview ? (['hsb', 'hsl', 'rgb'] as const)[Math.floor(t.secs / 2) % 3]! : mode;

    // Ranges are per mode. One max applies to every channel; four set each channel's own.
    if (m === 'rgb') t.colorMode('rgb', 1);
    else t.colorMode(m, 360, 100, 100, 1);

    t.char('#');
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const u = x / (cols - 1);
        const v = y / (rows - 1);
        if (m === 'rgb') {
          t.charColor(u, v, 0.5 + 0.5 * Math.sin(t.secs));
          t.cellColor(u * 0.2, v * 0.2, 0.1);
        } else {
          t.charColor((u * 360 + t.secs * 30) % 360, 90, 100 - v * 55);
          t.cellColor((u * 360 + t.secs * 30) % 360, 70, 12);
        }
        t.push();
        t.translate(x - cols / 2, y - rows / 2);
        t.point();
        t.pop();
      }
    }
    // Numeric colour state is per mode, so put it back before anything else runs.
    t.colorMode('rgb', 255);
    stage.say(`colorMode('${m}')`);
  });

  return stage.dispose;
};

export default mount;
