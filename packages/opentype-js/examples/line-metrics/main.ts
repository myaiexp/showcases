// hhea ascender, descender and lineGap against the OS/2 typo metrics: the line spacing of a paragraph
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const SETS = ['hhea', 'typo', 'win'] as const;
type Set = (typeof SETS)[number];
const TEXT = ['Line metrics decide', 'how far apart the lines', 'of a paragraph sit.'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Line height = ascender - descender + lineGap (font units) times size / unitsPerEm. The tables disagree, so apps disagree.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Fira Sans'));
  const hhea = font.tables.hhea as { ascender: number; descender: number; lineGap: number };
  const os2 = font.tables.os2 as { sTypoAscender: number; sTypoDescender: number; sTypoLineGap: number; usWinAscent: number; usWinDescent: number };
  let which: Set = 'hhea';

  const metrics = (k: Set) =>
    k === 'hhea'
      ? { asc: hhea.ascender, desc: hhea.descender, gap: hhea.lineGap }
      : k === 'typo'
        ? { asc: os2.sTypoAscender, desc: os2.sTypoDescender, gap: os2.sTypoLineGap }
        : { asc: os2.usWinAscent, desc: -os2.usWinDescent, gap: 0 };

  function draw() {
    stage.clear();
    const { asc, desc, gap } = metrics(which);
    const size = stage.preview ? 22 : 40;
    const s = size / font.unitsPerEm;
    const lh = (asc - desc + gap) * s;
    const left = stage.width * 0.08;
    let y = (stage.height - TEXT.length * lh) / 2 + asc * s;
    TEXT.forEach((line, i) => {
      g.fillStyle = i % 2 ? 'rgba(90,209,255,0.10)' : 'rgba(90,209,255,0.20)';
      g.fillRect(left - 6, y - asc * s, stage.width * 0.84, (asc - desc) * s);
      const p = font.getPath(line, left, y, size);
      p.fill = INK;
      p.draw(g);
      y += lh;
    });
    g.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
    g.fillStyle = ACCENT;
    g.fillText(`${which}: ${asc} ${desc} gap ${gap} -> line height ${lh.toFixed(1)}px (${(lh / size).toFixed(2)} em)`, 10, stage.height - 10);
    g.fillStyle = GUIDE;
    g.fillText('bands = ascender to descender; gaps between them = lineGap', 10, 16);
  }

  draw();
  let n = 0;
  stage.every(1700, () => {
    if (!stage.preview) return;
    which = SETS[++n % 3]!;
    draw();
  });
  stage.select('Metrics', { options: SETS.map((k) => ({ label: k === 'win' ? 'OS/2 usWin (ascent + descent)' : k === 'typo' ? 'OS/2 typo' : 'hhea', value: k })), value: which, onChange: (v) => { which = v; draw(); } });
  return stage.dispose;
};

export default mount;
