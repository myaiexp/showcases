// layers.setPaletteIndex(glyph, layer, slot) changes which palette colour one layer uses
import type { Mount } from '@/types.ts';
import { colorFont, GLYPH, SLOT_NAMES } from '../../shared/color-font.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a layer and a slot: only that layer re-points; the palette itself is untouched.' });
  const font = colorFont();
  let note = 'colorFont()';
  let layer = 0;
  let slot = 0;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.width * 0.45, stage.height * 0.58);
    font.glyphs.get(GLYPH.badge).getPath(stage.width / 2 - size / 2, 18 + size * 0.8, size, { fill: INK }, font).draw(c);
    const colors = font.palettes.get(0)!;
    const cell = Math.min(34, stage.width / 8);
    font.layers.get(GLYPH.badge)!.forEach((l, i) => {
      c.fillStyle = INK;
      c.font = '11px ui-monospace, monospace';
      c.textAlign = 'right';
      const y = stage.height - 74 + i * 14;
      c.fillText(`${l.glyph.name}`, stage.width / 2 - 8, y);
      c.fillStyle = colors[l.paletteIndex]!;
      c.fillRect(stage.width / 2, y - 10, 30, 11);
      c.fillStyle = INK;
      c.textAlign = 'left';
      c.fillText(`slot ${l.paletteIndex} ${SLOT_NAMES[l.paletteIndex]}`, stage.width / 2 + 38, y);
    });
    c.fillStyle = ACCENT;
    c.textAlign = 'center';
    c.font = '13px ui-monospace, monospace';
    c.fillText(note, stage.width / 2, stage.height - 8 + (cell > 0 ? 0 : 0));
  };

  const set = (l: number, s: number) => {
    font.layers.setPaletteIndex(GLYPH.badge, l, s);
    note = `setPaletteIndex(badge, ${l}, ${s})`;
    render();
  };

  render();
  if (stage.preview) stage.every(1100, (i) => set(i % 4, (Math.floor(i / 4) + (i % 4) + 1) % 5));
  stage.select('Layer', {
    options: ['0 disc', '1 ring', '2 star', '3 shine'].map((label, v) => ({ value: v, label })),
    value: layer,
    onChange: (v) => (layer = v),
  });
  stage.select('Slot', {
    options: SLOT_NAMES.map((n, v) => ({ value: v, label: `${v}: ${n}` })),
    value: slot,
    onChange: (v) => (slot = v),
  });
  stage.button('setPaletteIndex', { onClick: () => set(layer, slot) });
  return stage.dispose;
};

export default mount;
