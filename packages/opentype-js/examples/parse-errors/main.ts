// opentype.parse on bytes that are not a usable font: what each kind of bad input throws
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'parse() reads the first four bytes as a signature, then the table directory; bad bytes fail at the first thing that does not fit.' });
  const g = stage.ctx;
  const real = await fontFile('Fira Sans');
  const ascii = (s: string) => new TextEncoder().encode(s).buffer as ArrayBuffer;

  // Inputs made in code: none of them is a font.
  const cases: { name: string; bytes: ArrayBuffer }[] = [
    { name: 'empty buffer', bytes: new ArrayBuffer(0) },
    { name: '64 zero bytes', bytes: new ArrayBuffer(64) },
    { name: 'plain text', bytes: ascii('Hello, this is not a font at all.') },
    { name: 'zip header (PK)', bytes: new Uint8Array([0x50, 0x4b, 3, 4, 0, 0, 0, 0]).buffer as ArrayBuffer },
    { name: 'WOFF2 signature', bytes: ascii('wOF2\0\0\0\0\0\0\0\0') },
    { name: 'first 100 bytes of a real OTF', bytes: real.slice(0, 100) },
    { name: 'half of a real OTF', bytes: real.slice(0, real.byteLength / 2) },
    { name: 'the whole real OTF', bytes: real },
  ];

  let current = 0;
  function draw() {
    const c = cases[current]!;
    let kind = 'parsed';
    let message = 'no error';
    let result = '';
    try {
      const font = opentype.parse(c.bytes);
      result = `${font.getEnglishName('fontFamily')}, ${font.numGlyphs} glyphs`;
    } catch (e) {
      kind = (e as Error).name;
      message = (e as Error).message;
    }
    stage.clear();
    const ok = kind === 'parsed';
    g.textBaseline = 'alphabetic';
    g.font = `${stage.preview ? 12 : 15}px ui-monospace, monospace`;
    g.fillStyle = GUIDE;
    g.fillText(`parse(${c.name})`, 14, stage.height * 0.2);
    g.fillText(`${c.bytes.byteLength} bytes`, 14, stage.height * 0.2 + 22);
    g.font = `bold ${stage.preview ? 22 : 34}px ui-monospace, monospace`;
    g.fillStyle = ok ? INK : ACCENT;
    g.fillText(kind, 14, stage.height * 0.5);
    g.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    g.fillStyle = INK;
    const text = ok ? result : message;
    // Wrap the message to the pane.
    const perLine = Math.floor((stage.width - 28) / (stage.preview ? 6.6 : 8.4));
    for (let i = 0; i < 4 && i * perLine < text.length; i++) {
      g.fillText(text.slice(i * perLine, (i + 1) * perLine), 14, stage.height * 0.5 + 30 + i * 20);
    }
  }

  draw();
  stage.every(1700, () => {
    if (!stage.preview) return;
    current = (current + 1) % cases.length;
    draw();
  });
  stage.select('Input', {
    options: cases.map((c, i) => ({ label: c.name, value: i })),
    value: 0,
    onChange: (v) => {
      current = v;
      draw();
    },
  });
  return stage.dispose;
};

export default mount;
