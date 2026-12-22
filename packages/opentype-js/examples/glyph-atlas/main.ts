// Font.glyphs.get(i) for i in 0…numGlyphs: every glyph of a font, drawn in a scrolling grid
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { type FontName, fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const NAMES: FontName[] = ['Roboto Black', 'Fira Sans', 'Noto Emoji', 'Scheherazade', 'Zycon', 'Vibur', 'Abril Fatface'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 480, hint: 'Glyphs in index order, not character order: ligatures, accents and alternates all have their own place.' });
  let font = opentype.parse(await fontFile(stage.preview ? 'Noto Emoji' : 'Roboto Black'));
  let name = stage.preview ? 'Noto Emoji' : 'Roboto Black';
  let scroll = 0;
  let auto = true;
  let sliderMax = 1;

  stage.frame((_t, dt) => {
    const c = stage.ctx;
    stage.clear();
    const cell = stage.preview ? 40 : 60;
    const cols = Math.max(1, Math.floor(stage.width / cell));
    const rows = Math.ceil(font.numGlyphs / cols);
    const total = rows * cell;
    if (auto) scroll += dt * (stage.preview ? 36 : 50);
    scroll = ((scroll % total) + total) % total;
    sliderMax = total;
    const x0 = (stage.width - cols * cell) / 2;
    const first = Math.floor(scroll / cell);
    const size = cell * 0.55;
    for (let r = first; r <= first + Math.ceil(stage.height / cell); r++) {
      const row = r % rows;
      for (let col = 0; col < cols; col++) {
        const index = row * cols + col;
        if (index >= font.numGlyphs) continue;
        const glyph = font.glyphs.get(index);
        const x = x0 + col * cell;
        const y = r * cell - scroll;
        c.strokeStyle = '#1e2430';
        c.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
        glyph.draw(c, x + (cell - glyph.advanceWidth * (size / font.unitsPerEm)) / 2, y + cell * 0.68, size, { fill: INK });
        if (!stage.preview) {
          c.fillStyle = '#5b6578';
          c.font = '9px ui-monospace, monospace';
          c.textAlign = 'left';
          c.fillText(String(index), x + 3, y + 11);
        }
      }
    }
    if (stage.preview) return;
    c.fillStyle = ACCENT;
    c.font = '12px ui-monospace, monospace';
    c.textAlign = 'right';
    c.fillText(`${name}: ${font.numGlyphs} glyphs`, stage.width - 8, stage.height - 8);
  });

  stage.select('Font', {
    options: NAMES.map((n) => ({ value: n, label: n })),
    value: name as FontName,
    onChange: async (next) => {
      const loaded = opentype.parse(await fontFile(next));
      if (stage.disposed) return;
      font = loaded;
      name = next;
      scroll = 0;
    },
  });
  stage.toggle('Scroll', { checked: true, onChange: (v) => (auto = v) });
  stage.slider('Position', { min: 0, max: 1, step: 0.001, value: 0, format: () => '', onInput: (v) => {
    auto = false;
    scroll = v * sliderMax;
  } });
  return stage.dispose;
};

export default mount;
