// fontSource option: textmode.create() starts straight from a bundled font file instead of the default
import { textmode } from 'textmode.js';
import frakturUrl from 'katex/dist/fonts/KaTeX_Fraktur-Regular.woff?url';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every glyph on this canvas comes from a blackletter font, not the built-in one.' });
  // fontSource takes a URL. Here it is a file the bundler emits, so nothing is fetched elsewhere.
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 18 : 24), fontSource: frakturUrl }));

  t.draw(() => {
    t.background(24, 18, 14);
    t.cellColor(24, 18, 14);
    const { cols, rows } = t.grid!;
    t.printAlign('center', 'middle');
    t.charColor(255, 214, 150);
    t.print('textmode', 0, -Math.round(rows * 0.2));
    t.charColor(150, 220, 255);
    t.print('in Fraktur', 0, 0);
    // The wave of letters shows that the font covers a full alphabet.
    const alphabet = 'abcdefghijklmnopqrstuvwxyz';
    for (let i = 0; i < Math.min(alphabet.length, cols - 2); i++) {
      t.push();
      t.translate(i - alphabet.length / 2, Math.round(rows * 0.3 + Math.sin(t.secs * 3 + i * 0.5) * 1.5));
      t.char(alphabet[i]!);
      t.charColor(255, 150 + i * 4, 110);
      t.point();
      t.pop();
    }
    stage.say(`${t.font.characters.length} glyphs in the loaded font`);
  });

  return stage.dispose;
};

export default mount;
