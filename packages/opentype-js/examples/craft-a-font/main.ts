// The README's recipe: a .notdef and some letters built with Path moveTo/lineTo, then a Font to set text in
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const WORDS = ['TALL HILL', 'VITAL AIR', 'LATE ALE', 'HAT LAIR'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Only A V T L I H E exist in this font: any other character falls back to the .notdef box.' });
  const g = stage.ctx;

  // The .notdef glyph is required: here a hollow box so the missing letters show.
  const notdefPath = new opentype.Path();
  notdefPath.moveTo(80, 0);
  notdefPath.lineTo(80, 700);
  notdefPath.lineTo(520, 700);
  notdefPath.lineTo(520, 0);
  notdefPath.close();
  notdefPath.moveTo(140, 60);
  notdefPath.lineTo(460, 60);
  notdefPath.lineTo(460, 640);
  notdefPath.lineTo(140, 640);
  notdefPath.close();
  const notdefGlyph = new opentype.Glyph({ name: '.notdef', advanceWidth: 600, path: notdefPath, index: 0 });

  // Each letter is straight lines: moveTo starts a contour, lineTo extends it, close ends it.
  const aPath = new opentype.Path();
  aPath.moveTo(30, 0);
  aPath.lineTo(260, 700);
  aPath.lineTo(340, 700);
  aPath.lineTo(570, 0);
  aPath.lineTo(480, 0);
  aPath.lineTo(430, 160);
  aPath.lineTo(170, 160);
  aPath.lineTo(120, 0);
  aPath.close();
  aPath.moveTo(200, 240);
  aPath.lineTo(400, 240);
  aPath.lineTo(300, 560);
  aPath.close();

  const vPath = new opentype.Path();
  vPath.moveTo(30, 700);
  vPath.lineTo(120, 700);
  vPath.lineTo(300, 140);
  vPath.lineTo(480, 700);
  vPath.lineTo(570, 700);
  vPath.lineTo(340, 0);
  vPath.lineTo(260, 0);
  vPath.close();

  const tPath = new opentype.Path();
  tPath.moveTo(30, 700);
  tPath.lineTo(570, 700);
  tPath.lineTo(570, 620);
  tPath.lineTo(340, 620);
  tPath.lineTo(340, 0);
  tPath.lineTo(260, 0);
  tPath.lineTo(260, 620);
  tPath.lineTo(30, 620);
  tPath.close();

  const lPath = new opentype.Path();
  lPath.moveTo(100, 0);
  lPath.lineTo(100, 700);
  lPath.lineTo(190, 700);
  lPath.lineTo(190, 80);
  lPath.lineTo(520, 80);
  lPath.lineTo(520, 0);
  lPath.close();

  const iPath = new opentype.Path();
  iPath.moveTo(40, 0);
  iPath.lineTo(40, 80);
  iPath.lineTo(130, 80);
  iPath.lineTo(130, 620);
  iPath.lineTo(40, 620);
  iPath.lineTo(40, 700);
  iPath.lineTo(310, 700);
  iPath.lineTo(310, 620);
  iPath.lineTo(220, 620);
  iPath.lineTo(220, 80);
  iPath.lineTo(310, 80);
  iPath.lineTo(310, 0);
  iPath.close();

  const hPath = new opentype.Path();
  hPath.moveTo(90, 0);
  hPath.lineTo(90, 700);
  hPath.lineTo(180, 700);
  hPath.lineTo(180, 400);
  hPath.lineTo(420, 400);
  hPath.lineTo(420, 700);
  hPath.lineTo(510, 700);
  hPath.lineTo(510, 0);
  hPath.lineTo(420, 0);
  hPath.lineTo(420, 320);
  hPath.lineTo(180, 320);
  hPath.lineTo(180, 0);
  hPath.close();

  const ePath = new opentype.Path();
  ePath.moveTo(100, 0);
  ePath.lineTo(100, 700);
  ePath.lineTo(520, 700);
  ePath.lineTo(520, 620);
  ePath.lineTo(190, 620);
  ePath.lineTo(190, 400);
  ePath.lineTo(460, 400);
  ePath.lineTo(460, 320);
  ePath.lineTo(190, 320);
  ePath.lineTo(190, 80);
  ePath.lineTo(520, 80);
  ePath.lineTo(520, 0);
  ePath.close();

  const spacePath = new opentype.Path();
  const letters: [string, opentype.Path, number][] = [
    ['A', aPath, 600], ['V', vPath, 600], ['T', tPath, 600], ['L', lPath, 600],
    ['I', iPath, 350], ['H', hPath, 600], ['E', ePath, 600], [' ', spacePath, 300],
  ];
  const glyphs = [notdefGlyph];
  for (const [ch, path, advanceWidth] of letters) {
    glyphs.push(new opentype.Glyph({ name: ch === ' ' ? 'space' : ch, unicode: ch.charCodeAt(0), advanceWidth, path, index: glyphs.length }));
  }

  const font = new opentype.Font({
    familyName: 'OpenTypeSans',
    styleName: 'Medium',
    unitsPerEm: 1000,
    ascender: 800,
    descender: -200,
    glyphs,
  });
  font.kerningPairs = {};

  let text = WORDS[0]!;
  let step = 0;
  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.4, (stage.width * 0.86) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const baseline = stage.height * 0.5;
    {
      const p = font.getPath(text, x, baseline, size);
      p.fill = INK;
      p.draw(g);
    }
    // The first glyph's outline points, revealed one by one: the commands you wrote.
    const first = font.stringToGlyphs(text)[0]!;
    const cmds = first.getPath(x, baseline, size).commands;
    const shown = Math.min(cmds.length, step % (cmds.length + 6));
    g.fillStyle = ACCENT;
    cmds.slice(0, shown).forEach((c, i) => {
      if (c.type === 'Z') return;
      g.beginPath();
      g.arc(c.x, c.y, i === shown - 1 ? 5 : 3, 0, Math.PI * 2);
      g.fill();
    });
    g.fillStyle = GUIDE;
    g.font = '12px ui-monospace, monospace';
    g.fillText(`${font.getEnglishName('fontFamily')} ${font.getEnglishName('fontSubfamily')} · ${glyphs.length} glyphs · .notdef drawn for missing letters`, 10, stage.height - 12);
  }

  draw();
  let n = 0;
  stage.every(stage.preview ? 220 : 260, () => {
    step++;
    if (stage.preview && step % 14 === 0) text = WORDS[++n % WORDS.length]!;
    draw();
  });
  stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
