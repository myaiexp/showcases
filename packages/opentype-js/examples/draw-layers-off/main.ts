// drawLayers: false skips COLR, so getPath draws the base glyphs' own outlines
import type { Mount } from '@/types.ts';
import { colorFont } from '../../shared/color-font.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Top: the colour glyphs. Bottom: the same text with drawLayers: false, the monochrome fallback a non-colour renderer shows.' });
  const font = colorFont();
  let text = 'ABCD';
  let palette = 0;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.width / (Math.max(text.length, 3) * 1.15), stage.height * 0.34);
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    font.getPath(text, x, 20 + size * 0.8, size, { usePalette: palette }).draw(c);
    const path = font.getPath(text, x, stage.height - 30, size, { drawLayers: false });
    path.fill = INK;
    path.draw(c);
    c.font = '12px ui-monospace, monospace';
    c.fillStyle = ACCENT;
    c.textAlign = 'left';
    c.fillText('drawLayers: true', 10, stage.height / 2 + 4);
    c.textAlign = 'right';
    c.fillText('drawLayers: false', stage.width - 10, stage.height - 6);
    c.fillText(`usePalette: ${palette}`, stage.width - 10, stage.height / 2 + 4);
  };

  render();
  if (stage.preview) stage.every(1100, (i) => ((palette = (i + 1) % 3), render()));
  stage.text('Text', { value: text, onChange: (v) => ((text = v || ' '), render()) });
  stage.select('Palette', {
    options: [0, 1, 2].map((v) => ({ value: v, label: String(v) })),
    value: palette,
    onChange: (v) => ((palette = v), render()),
  });
  return stage.dispose;
};

export default mount;
