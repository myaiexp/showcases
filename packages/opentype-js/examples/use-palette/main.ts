// The usePalette render option picks which CPAL palette colours the same glyphs
import type { Mount } from '@/types.ts';
import { colorFont, PALETTES } from '../../shared/color-font.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Same glyphs, same layers: only usePalette changes, and the layer colours come from that CPAL palette.' });
  const font = colorFont();
  let text = 'ABCD';
  let palette = 0;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.width / (Math.max(text.length, 3) * 1.1), stage.height * 0.5);
    const width = font.getAdvanceWidth(text, size);
    font.getPath(text, (stage.width - width) / 2, stage.height / 2 + size * 0.3, size, { usePalette: palette }).draw(c);
    c.font = '14px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillStyle = ACCENT;
    c.fillText(`usePalette: ${palette}  (${PALETTES[palette]?.name})`, stage.width / 2, stage.height - 18);
    c.fillStyle = INK;
    font.palettes.get(palette)!.forEach((color, i, all) => {
      c.fillStyle = color;
      c.fillRect(stage.width / 2 + (i - all.length / 2) * 22, stage.height - 46, 18, 12);
    });
  };

  render();
  if (stage.preview) {
    stage.every(1400, (i) => {
      palette = (i + 1) % font.palettes.getAll().length;
      render();
    });
  }
  stage.text('Text', { value: text, onChange: (v) => ((text = v || ' '), render()) });
  stage.select('Palette', {
    options: PALETTES.map((p, i) => ({ value: i, label: `${i}: ${p.name}` })),
    value: palette,
    onChange: (v) => ((palette = v), render()),
  });
  return stage.dispose;
};

export default mount;
