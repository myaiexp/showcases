// palettes.delete(paletteIndex) drops one palette and the rest shift down
import type { Mount } from '@/types.ts';
import { colorFont, GLYPH } from '../../shared/color-font.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each column draws the same glyphs with usePalette = its index. Delete one and the others renumber.' });
  let font = colorFont();
  let target = 1;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const count = font.palettes.getAll().length;
    const col = stage.width / 3;
    const size = stage.preview ? col * 0.4 : Math.min(col * 0.62, 90);
    for (let i = 0; i < count; i++) {
      const cx = col * (i + 0.5);
      const opts = { usePalette: i };
      // The glyph pieces are plain glyphs, so the layered ones are drawn through their letters.
      const top = stage.preview ? 62 : stage.height / 2 + size * 0.1;
      font.getPath('AC', cx - size, top, size, opts).draw(c);
      font.getPath('BD', cx - size, top + size * 1.15, size, opts).draw(c);
      c.fillStyle = i === target ? ACCENT : INK;
      c.font = '13px ui-monospace, monospace';
      c.textAlign = 'center';
      c.fillText(stage.preview ? String(i) : `usePalette: ${i}`, cx, stage.preview ? 22 : 28);
    }
    if (stage.preview) return;
    c.fillStyle = INK;
    c.textAlign = 'center';
    c.fillText(`${count} palettes left  (glyph ${GLYPH.badge}+ are layered)`, stage.width / 2, stage.height - 14);
  };

  render();
  if (stage.preview) {
    stage.every(1500, () => {
      if (font.palettes.getAll().length <= 1) font = colorFont();
      else font.palettes.delete(font.palettes.getAll().length - 1 > 1 ? 1 : 0);
      render();
    });
  }
  const pick = stage.select('Palette', {
    options: [0, 1, 2].map((v) => ({ value: v, label: String(v) })),
    value: target,
    onChange: (v) => ((target = v), render()),
  });
  stage.button('delete(palette)', {
    onClick: () => {
      if (font.palettes.getAll().length > 1 && target < font.palettes.getAll().length) font.palettes.delete(target);
      target = Math.min(target, font.palettes.getAll().length - 1);
      pick?.set(target);
      render();
    },
  });
  stage.button('Restore', { onClick: () => ((font = colorFont()), render()) });
  return stage.dispose;
};

export default mount;
