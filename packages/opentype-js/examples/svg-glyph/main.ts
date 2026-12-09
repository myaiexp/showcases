// font.svgImages.getAsync(index) decodes the SVG; draw once it has resolved
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'SVG images decode asynchronously: the glyph draws as its plain outline until getAsync resolves, then as the colour image.' });
  const font = opentype.parse(await fontFile('SVG Glyphs Test'));
  const glyph = font.charToGlyph('\u{1F590}');
  let wobble = true;
  let size = 200;

  // Wait for the decode; the image is cached on the font afterwards.
  const image = await font.svgImages.getAsync(glyph.index);
  if (stage.disposed) return stage.dispose;

  stage.frame((t) => {
    const c = stage.ctx;
    stage.clear();
    const s = Math.min(wobble ? size * (0.8 + 0.2 * Math.sin(t / 500)) : size, stage.height * 0.8);
    const scale = s / font.unitsPerEm;
    const x = (stage.width - glyph.advanceWidth * scale) / 2;
    glyph.draw(c, x, stage.height / 2 + s * 0.35, s, {}, font);
    c.fillStyle = ACCENT;
    c.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
    c.textAlign = 'center';
    c.fillText(stage.preview ? `getAsync(${glyph.index}): lsb ${image?.leftSideBearing.toFixed(0)}, baseline ${image?.baseline.toFixed(0)}` : `getAsync(${glyph.index}) -> leftSideBearing ${image?.leftSideBearing.toFixed(0)}, baseline ${image?.baseline.toFixed(0)}`, stage.width / 2, stage.height - 26);
    c.fillStyle = INK;
    c.fillText(`image ${image?.image.width.toFixed(0)} x ${image?.image.height.toFixed(0)} font units`, stage.width / 2, stage.height - 10);
  });

  stage.slider('Size', { min: 60, max: 360, step: 1, value: size, onInput: (v) => (size = v) });
  stage.toggle('Pulse', { checked: wobble, onChange: (v) => (wobble = v) });
  return stage.dispose;
};

export default mount;
