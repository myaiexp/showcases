// glyph.getLayers(font) returns {glyph, paletteIndex} per layer, drawn here one by one
import type { Mount } from '@/types.ts';
import { colorFont, LETTERS } from '../../shared/color-font.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each layer is a plain glyph plus a palette slot. Spread them out and the colour glyph comes apart.' });
  const font = colorFont();
  let which = 0;
  let spread = -1;

  stage.frame((t) => {
    const c = stage.ctx;
    stage.clear();
    const glyph = font.charToGlyph(LETTERS[which]!);
    const layers = glyph.getLayers(font)!;
    const k = spread >= 0 ? spread : 0.5 - 0.5 * Math.cos(t / 700);
    const size = Math.min(stage.width * 0.45, stage.height * 0.55);
    const gap = size * 0.28 * k;
    layers.forEach((layer, i) => {
      const fill = font.palettes.getColor(layer.paletteIndex, 0, 'hexa');
      const x = stage.width / 2 - size / 2 + (i - (layers.length - 1) / 2) * gap * 1.4;
      const y = stage.height / 2 + size * 0.3 - (i - (layers.length - 1) / 2) * gap;
      layer.glyph.getPath(x, y, size, { fill }, font).draw(c);
      if (stage.preview) return;
      c.fillStyle = INK;
      c.globalAlpha = Math.min(1, k * 2);
      c.font = '11px ui-monospace, monospace';
      c.textAlign = 'left';
      c.fillText(`${i}: ${layer.glyph.name} -> slot ${layer.paletteIndex}`, 12, 20 + i * 16);
      c.globalAlpha = 1;
    });
    c.fillStyle = ACCENT;
    c.font = '13px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillText(`'${LETTERS[which]}'.getLayers(font): ${layers.length} layers`, stage.width / 2, stage.height - 14);
  });

  if (stage.preview) stage.every(2800, (i) => (which = (i + 1) % LETTERS.length));
  stage.select('Glyph', {
    options: [...LETTERS].map((l, i) => ({ value: i, label: `${l}  ${font.charToGlyph(l).name}` })),
    value: which,
    onChange: (v) => (which = v),
  });
  stage.slider('Spread', { min: -0.01, max: 1, step: 0.01, value: -0.01, format: (v) => (v < 0 ? 'auto' : v.toFixed(2)), onInput: (v) => (spread = v < 0 ? -1 : v) });
  return stage.dispose;
};

export default mount;
