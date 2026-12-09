// A type specimen sheet for each bundled font, built from the font's own names and metrics
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const FONTS: FontName[] = ['Abril Fatface', 'Fira Sans', 'Vibur', 'Roboto Black', 'Source Sans Pro', 'Changa', 'Jomhuria'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440, hint: 'Everything on the sheet is drawn with Font.getPath from the font itself; the labels come from its name table.' });
  const fonts = await Promise.all(FONTS.map(async (name) => opentype.parse(await fontFile(name))));
  let current = 0;
  let sample = 'Sphinx of black quartz, judge my vow';
  let shown = 0;

  stage.frame((_t, dt) => {
    const font = fonts[current]!;
    const c = stage.ctx;
    const W = stage.width;
    const H = stage.height;
    shown = Math.min(1, shown + dt * 2.5);
    stage.clear();
    c.globalAlpha = shown;

    // Big "Aa" on the left, sized from the font's own ascender and descender.
    const big = (H * 0.62 * font.unitsPerEm) / (font.ascender - font.descender);
    const baseline = H * 0.12 + (font.ascender / font.unitsPerEm) * big;
    // Font.getPath returns one black path whatever fill option it gets (see traps): colour it after.
    const aa = font.getPath('Aa', W * 0.04, baseline, big);
    aa.fill = ACCENT;
    aa.draw(c);

    // Name records from the font's name table, and its glyph and outline facts.
    const right = W * 0.04 + font.getAdvanceWidth('Aa', big) + W * 0.04;
    const label = (text: string, y: number, color = INK, px = 13) => {
      c.fillStyle = color;
      c.font = `${px}px system-ui, sans-serif`;
      c.fillText(text, right, y);
    };
    label(font.getEnglishName('fullName') ?? '', H * 0.16, INK, stage.preview ? 14 : 22);
    if (!stage.preview) {
      label(`${font.getEnglishName('designer') ?? font.getEnglishName('manufacturer') ?? ''}`.trim(), H * 0.16 + 24, GUIDE);
      label(`${font.numGlyphs} glyphs · ${font.outlinesFormat} outlines · ${font.unitsPerEm} units per em`, H * 0.16 + 44, 'rgba(232,230,227,0.6)');
    }

    // The alphabet and figures in the font, then the sample in two sizes, each fitted to width.
    const room = W - right - W * 0.03;
    const lines = stage.preview ? ['ABCDEFGHIJKLM', 'abcdefghijklm'] : ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz', '0123456789 &?!@', sample];
    let y = H * (stage.preview ? 0.42 : 0.38);
    for (const line of lines) {
      const size = Math.min(stage.preview ? 26 : 34, room / font.getAdvanceWidth(line, 1));
      y += size * 1.25;
      const path = font.getPath(line, right, y, size);
      path.fill = INK;
      path.draw(c);
    }
    c.globalAlpha = 1;
  });

  const show = (i: number) => {
    current = i;
    shown = 0;
  };
  if (stage.preview) stage.every(2600, (i) => show((i + 1) % fonts.length));
  stage.select('Font', { options: FONTS.map((f, i) => ({ value: i, label: f })), onChange: show });
  stage.text('Sample', { value: sample, onChange: (v) => (sample = v || ' ') });
  return stage.dispose;
};

export default mount;
