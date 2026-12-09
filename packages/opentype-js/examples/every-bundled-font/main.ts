// One sample line in each bundled test font, parsed side by side and labelled with its family name
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

// A string each font can set (emoji and CJK fonts have only a few code points).
const SAMPLES: [FontName, string][] = [
  ['Fira Sans', 'Fira Sans office'],
  ['Fira Sans WOFF', 'Fira Sans WOFF'],
  ['Roboto Black', 'Roboto Black'],
  ['Abril Fatface', 'Abril Fatface'],
  ['Source Sans Pro', 'Source Sans Pro'],
  ['Vibur', 'Vibur neon'],
  ['Changa', 'Changa أهلاً'],
  ['Changa Variable', 'Changa Variable'],
  ['Scheherazade', 'السلام عليكم'],
  ['Jomhuria', 'جمهورية Jomhuria'],
  ['Noto Emoji', '😀🚀🌈🐙'],
  ['Zycon', '☀☁🕛🔒'],
  ['Ligature Test', 'ABC 012'],
  ['CMAP 14 Test', '芦≩'],
  ['Single Line Test', '0101'],
  ['SVG Glyphs Test', '🖐'],
  ['SVG Gradient Test', '👥👫'],
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 640, hint: 'Seventeen files, one parse call each. SVG-glyph fonts draw their fallback outlines here.' });
  const g = stage.ctx;
  const list = stage.preview ? SAMPLES.slice(0, 8) : SAMPLES;
  const fonts = await Promise.all(list.map(async ([name]) => opentype.parse(await fontFile(name))));

  const rowH = stage.preview ? 40 : 36;
  const visible = Math.floor(stage.height / rowH);
  let offset = 0;

  function draw() {
    stage.clear();
    g.textBaseline = 'alphabetic';
    for (let r = 0; r < visible; r++) {
      const i = (offset + r) % list.length;
      if (stage.preview ? false : offset + r >= list.length) break;
      const font = fonts[i]!;
      const [name, sample] = list[i]!;
      const y = r * rowH + rowH * 0.72;
      // drawSVG/drawLayers off: draw the plain outlines even for colour fonts.
      {
        const fit = stage.preview ? (stage.width * 0.52) / Math.max(1, font.getAdvanceWidth(sample, 1)) : Infinity;
        const p = font.getPath(sample, 12, y, Math.min(rowH * 0.62, fit), { drawSVG: false, drawLayers: false });
        p.fill = INK;
        p.draw(g);
      }
      g.font = `${stage.preview ? 9 : 11}px ui-monospace, monospace`;
      g.textAlign = 'right';
      g.fillStyle = ACCENT;
      g.fillText((font.getEnglishName('fontFamily') ?? name).slice(0, stage.preview ? 16 : 40), stage.width - 8, stage.preview ? y - 4 : y - 12);
      g.fillStyle = GUIDE;
      if (!stage.preview) g.fillText(`${font.numGlyphs} glyphs · ${font.outlinesFormat}`, stage.width - 10, y + 2);
      g.textAlign = 'start';
    }
  }

  draw();
  stage.every(1400, () => {
    if (!stage.preview) return;
    offset = (offset + 1) % list.length;
    draw();
  });
  return stage.dispose;
};

export default mount;
