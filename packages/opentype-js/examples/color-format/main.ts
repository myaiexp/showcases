// The colorFormat values getColor returns for one colour, and toCPALcolor's integer
import type { ColorFormat } from 'opentype.js';
import type { Mount } from '@/types.ts';
import { colorFont, SLOT_NAMES } from '../../shared/color-font.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const FORMATS: ColorFormat[] = ['rgb', 'rgba', 'hex', 'hexa', 'hsl', 'hsla', 'bgra', 'raw'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'getColor(slot, palette, colorFormat): the same colour eight ways. toCPALcolor gives the integer stored in the table.' });
  const font = colorFont();
  let slot = 0;
  let palette = 0;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const row = stage.preview ? 19 : 26;
    const y0 = stage.preview ? 18 : 40;
    c.fillStyle = font.palettes.getColor(slot, palette, 'hexa');
    c.beginPath();
    c.roundRect(10, y0 - 12, stage.preview ? 30 : 56, row * 9 - 6, 8);
    c.fill();
    c.font = `${stage.preview ? 10 : 15}px ui-monospace, monospace`;
    c.textAlign = 'left';
    const x = stage.preview ? 56 : 90;
    const show = (v: unknown) => (stage.preview ? JSON.stringify(v).replace(/"/g, '') : JSON.stringify(v));
    FORMATS.forEach((format, i) => {
      c.fillStyle = INK;
      c.fillText(format.padEnd(5), x, y0 + i * row + 4);
      c.fillStyle = ACCENT;
      c.fillText(show(font.palettes.getColor(slot, palette, format)), x + (stage.preview ? 32 : 60), y0 + i * row + 4);
    });
    c.fillStyle = INK;
    c.fillText('cpal', x, y0 + 8 * row + 4);
    c.fillStyle = ACCENT;
    const raw = font.palettes.toCPALcolor(font.palettes.getColor(slot, palette, 'hex'));
    c.fillText(stage.preview ? `0x${raw.toString(16)}` : `toCPALcolor('${font.palettes.getColor(slot, palette, 'hex')}') = 0x${raw.toString(16)}`, x + (stage.preview ? 32 : 60), y0 + 8 * row + 4);
  };

  render();
  if (stage.preview) {
    stage.every(1300, (i) => {
      slot = (i + 1) % 5;
      render();
    });
  }
  stage.select('Slot', {
    options: SLOT_NAMES.map((n, i) => ({ value: i, label: `${i}: ${n}` })),
    value: slot,
    onChange: (v) => ((slot = v), render()),
  });
  stage.select('Palette', {
    options: [0, 1, 2].map((v) => ({ value: v, label: String(v) })),
    value: palette,
    onChange: (v) => ((palette = v), render()),
  });
  return stage.dispose;
};

export default mount;
