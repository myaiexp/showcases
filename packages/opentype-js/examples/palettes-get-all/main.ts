// palettes.getAll() as a grid of swatches, one value shown in the chosen colorFormat
import type { ColorFormat } from 'opentype.js';
import type { Mount } from '@/types.ts';
import { colorFont, PALETTES } from '../../shared/color-font.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const FORMATS: ColorFormat[] = ['hex', 'rgb', 'hsl', 'rgba', 'hexa', 'hsla'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The swatches are getAll(); the line under them is get(palette, colorFormat)[colour] for the ringed one.' });
  const font = colorFont();
  let format: ColorFormat = 'hex';
  let pick = 0;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const all = font.palettes.getAll();
    const cols = all[0]!.length;
    const cell = Math.min(stage.preview ? 52 : 80, (stage.width - 90) / cols);
    const x0 = (stage.width - cell * cols) / 2 + 24;
    const y0 = stage.preview ? 18 : 50;
    c.textAlign = 'right';
    c.font = '12px system-ui, sans-serif';
    all.forEach((palette, row) => {
      c.fillStyle = INK;
      c.fillText(PALETTES[row]?.name ?? `#${row}`, x0 - 10, y0 + row * (cell + 6) + cell / 2 + 4);
      palette.forEach((color, col) => {
        c.fillStyle = color;
        c.beginPath();
        c.roundRect(x0 + col * cell, y0 + row * (cell + 6), cell - 6, cell - 6, 8);
        c.fill();
      });
    });
    c.strokeStyle = ACCENT;
    c.lineWidth = 3;
    const row = pick % all.length;
    const col = pick % cols;
    c.beginPath();
    c.roundRect(x0 + col * cell - 3, y0 + row * (cell + 6) - 3, cell, cell, 10);
    c.stroke();
    c.textAlign = 'center';
    c.fillStyle = ACCENT;
    c.font = '14px ui-monospace, monospace';
    const value = font.palettes.get(row, format)![col];
    c.fillText(`get(${row}, '${format}')[${col}] = ${value}`, stage.width / 2, stage.height - 24);
  };

  render();
  if (stage.preview) {
    stage.every(1300, (i) => {
      pick = i + 1;
      format = FORMATS[(i + 1) % FORMATS.length]!;
      render();
    });
  }
  stage.select('colorFormat', {
    options: FORMATS.map((f) => ({ value: f, label: f })),
    value: format,
    onChange: (v) => ((format = v), render()),
  });
  stage.slider('Colour', { min: 0, max: 14, step: 1, value: pick, onInput: (v) => ((pick = v), render()) });
  return stage.dispose;
};

export default mount;
