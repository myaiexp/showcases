// layers.remove(glyph, start, end) deletes a range of layers; with none left the outline shows
import type { Mount } from '@/types.ts';
import { colorFont, GLYPH } from '../../shared/color-font.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'remove(glyph, start, end) takes out layers start to end inclusive. With zero layers the glyph draws as its outline.' });
  let font = colorFont();
  let start = 1;
  let end = 2;
  let note = 'colorFont()';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.width * 0.45, stage.height * 0.6);
    font.glyphs.get(GLYPH.house).getPath(stage.width / 2 - size / 2, 20 + size * 0.8, size, { fill: INK }, font).draw(c);
    const layers = font.layers.get(GLYPH.house)!;
    c.font = '12px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillStyle = INK;
    c.fillText(layers.length ? layers.map((l, i) => `${i}:${l.glyph.name}`).join('  ') : '(no layers)', stage.width / 2, stage.height - 34);
    c.fillStyle = ACCENT;
    c.fillText(note, stage.width / 2, stage.height - 12);
  };

  const remove = (s: number, e: number) => {
    const n = font.layers.get(GLYPH.house)!.length;
    if (s >= n) return;
    font.layers.remove(GLYPH.house, s, Math.min(e, n - 1));
    note = `remove(house, ${s}, ${Math.min(e, n - 1)})`;
  };

  render();
  if (stage.preview) {
    stage.every(1300, (i) => {
      const k = i % 5;
      if (k === 0) remove(3, 3);
      else if (k === 1) remove(1, 1);
      else if (k === 2) remove(0, 1);
      else if (k === 3) {
        font = colorFont();
        note = 'colorFont()';
      }
      render();
    });
  }
  stage.slider('start', { min: 0, max: 3, step: 1, value: start, onInput: (v) => (start = v) });
  stage.slider('end', { min: 0, max: 3, step: 1, value: end, onInput: (v) => (end = v) });
  stage.button('remove', { onClick: () => (remove(start, Math.max(start, end)), render()) });
  stage.button('Restore', { onClick: () => {
    font = colorFont();
    note = 'colorFont()';
    render();
  } });
  return stage.dispose;
};

export default mount;
