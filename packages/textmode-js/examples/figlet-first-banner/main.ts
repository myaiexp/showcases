// First FIGlet banner: parseFigFont() turns FIGfont text into a font, figFont() activates it, figText() draws
import { textmode } from 'textmode.js';
import { FigletPlugin } from 'textmode.figlet.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { blockFont } from '../../shared/figfont.ts';

const WORDS = ['TEXTMODE', 'ASCII', 'FIGlet', 'HELLO'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The font is FIGfont text built in code from a canvas: the package ships no .flf files.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FigletPlugin] }));

  // parseFigFont() takes a name and the file's text; installing the plugin makes it available at once.
  const font = t.parseFigFont('block', blockFont({ rows: stage.preview ? 5 : 7, cols: stage.preview ? 5 : 8 }));
  t.figFont(font);
  t.figTextAlign('center');
  t.figTextBaseline('center');

  let text = stage.preview ? 'FIG' : 'TEXTMODE';
  stage.text('Text', { value: text, onChange: (v) => (text = v || ' '), size: 14 });
  if (stage.preview) stage.every(1500, (i) => (text = ['FIG', 'TEXT', 'ASCII', 'HELLO'][i % 4]!));

  t.draw(() => {
    t.background(8, 10, 26);
    t.charColor(255, 210, 120);
    t.cellColor(40, 20, 60);
    // Like every drawing call, figText() counts from the grid's centre: (0, 0) is the middle cell.
    // Alignment and baseline decide which point of the banner sits there.
    t.figText(text, 0, 0);
  });

  return stage.dispose;
};

export default mount;
