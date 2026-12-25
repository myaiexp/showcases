// SVG export: toSVG() draws the layer's glyphs as vector paths, filled or stroked
import monoUrl from 'katex/dist/fonts/KaTeX_Typewriter-Regular.woff?url';
import type { SVGExportOptions } from 'textmode.export.js';
import type { Mount } from '@/types.ts';
import { createExportStage, drawOrbit } from '../../shared/export-kit.ts';

const mount: Mount = (el, ctx) => {
  // The built-in font is made of pixels and exports no glyphs: SVG needs a font with outlines.
  const { stage, t, show } = createExportStage(el, ctx, 'Right: the markup from t.toSVG(), loaded as an image. It stays sharp at any size.', monoUrl);
  const options: SVGExportOptions = { drawMode: 'stroke', strokeWidth: 0.5, includeBackgroundRectangles: false };
  // Straight-sided glyphs: toSVG() 1.11.2 never returns for one like 'o' in this font (shared/traps.md).
  t.draw(() => drawOrbit(t, ['-', 'X', '+']));

  const draw = (): void => {
    if (t.grid && t.frameCount > 0) show(new Blob([t.toSVG(options)], { type: 'image/svg+xml' }), 'img');
  };
  stage.every(600, (i) => {
    if (stage.preview) options.drawMode = i % 6 < 3 ? 'stroke' : 'fill';
    draw();
  });

  stage.select<'fill' | 'stroke'>('drawMode', {
    options: [
      { value: 'stroke', label: 'stroke' },
      { value: 'fill', label: 'fill' },
    ],
    onChange: (v) => (options.drawMode = v),
  });
  stage.slider('strokeWidth', { min: 0.25, max: 3, step: 0.25, value: 0.5, onInput: (v) => (options.strokeWidth = v) });
  stage.toggle('Cell backgrounds', { checked: false, onChange: (v) => (options.includeBackgroundRectangles = v) });
  stage.button('Save poster.svg', { onClick: () => t.saveSVG({ ...options, filename: 'poster' }) });
  return stage.dispose;
};

export default mount;
