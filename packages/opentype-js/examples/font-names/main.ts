// The naming options given to new Font, read back from font.names after toArrayBuffer and parse
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { makeSampleGlyphs } from '../../shared/sample-font.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const DESIGNERS = ['Ada Lovelace', 'Grace Hopper', 'Hedy Lamarr', 'Alan Turing'];
const KEYS = ['fontFamily', 'fontSubfamily', 'fullName', 'postScriptName', 'designer', 'license', 'version', 'description', 'copyright'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The options go in as plain strings; after the round trip they come out of font.names.windows, English entry.' });
  const g = stage.ctx;
  let designer = DESIGNERS[0]!;
  let version = 'Version 1.0';

  function draw() {
    const font = new opentype.Font({
      familyName: 'NameLab',
      styleName: 'Regular',
      designer,
      license: 'SIL Open Font License 1.1',
      version,
      description: 'A font made only of names',
      copyright: `Copyright 2026 ${designer}`,
      unitsPerEm: 1000,
      ascender: 800,
      descender: -200,
      glyphs: makeSampleGlyphs(),
    });
    font.kerningPairs = {};
    // Save, parse, and ask the new Font for each name.
    const back = opentype.parse(font.toArrayBuffer());

    stage.clear();
    g.textBaseline = 'middle';
    const fs = stage.preview ? 10.5 : 13;
    g.font = `${fs}px ui-monospace, monospace`;
    const rowH = stage.preview ? 19 : 30;
    const top = stage.preview ? 16 : 30;
    const col2 = stage.width * 0.34;
    g.fillStyle = GUIDE;
    g.fillText('name', 12, top - rowH * 0.8);
    g.fillText('getEnglishName() after parse', col2, top - rowH * 0.8);
    KEYS.forEach((key, i) => {
      const y = top + i * rowH;
      const got = back.getEnglishName(key) ?? '';
      g.fillStyle = INK;
      g.fillText(key, 12, y);
      g.fillStyle = key === 'designer' || key === 'version' ? ACCENT : INK;
      const max = Math.floor((stage.width - col2 - 12) / (fs * 0.6));
      g.fillText(got.length > max ? `${got.slice(0, max - 1)}…` : got, col2, y);
    });
  }

  draw();
  let n = 0;
  stage.every(1400, () => {
    if (!stage.preview) return;
    n++;
    designer = DESIGNERS[n % DESIGNERS.length]!;
    version = `Version ${n % 3}.${n % 10}`;
    draw();
  });
  stage.text('Designer', { value: designer, onChange: (v) => { designer = v || ' '; draw(); } });
  stage.text('Version', { value: version, onChange: (v) => { version = v || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
