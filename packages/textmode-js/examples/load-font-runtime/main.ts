// loadFont: preload fonts with setActive = false, then switch the base layer between them
import { textmode, type TextmodeFont } from 'textmode.js';
import serifUrl from 'katex/dist/fonts/KaTeX_Main-Regular.woff?url';
import sansUrl from 'katex/dist/fonts/KaTeX_SansSerif-Regular.woff?url';
import frakturUrl from 'katex/dist/fonts/KaTeX_Fraktur-Regular.woff?url';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switching only changes which loaded font the base layer draws with.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 18 : 24) }));
  const fonts = new Map<string, TextmodeFont>();
  let current = 'default';

  const use = async (name: string): Promise<void> => {
    const font = fonts.get(name);
    if (!font) return;
    // A TextmodeFont can be passed back to loadFont() to make it the active glyph source.
    await t.loadFont(font);
    current = name;
  };

  t.setup(async () => {
    // setActive = false initialises the font and returns it without changing the display.
    fonts.set('Serif', await t.loadFont(serifUrl, false));
    fonts.set('Sans', await t.loadFont(sansUrl, false));
    fonts.set('Fraktur', await t.loadFont(frakturUrl, false));
    await use('Serif');
  });

  stage.select('Font', { options: ['Serif', 'Sans', 'Fraktur'].map((n) => ({ value: n, label: n })), value: 'Serif', onChange: (n) => void use(n) });
  if (stage.preview) {
    const order = ['Sans', 'Fraktur', 'Serif'];
    let i = 0;
    stage.every(1600, () => void use(order[i++ % 3]!));
  }

  t.draw(() => {
    t.background(18, 20, 28);
    t.cellColor(18, 20, 28);
    t.printAlign('center', 'middle');
    t.charColor(255, 224, 160);
    t.print('Hello', 0, -2);
    t.charColor(140, 200, 255);
    t.print(`set in ${current}`, 0, 2);
  });

  return stage.dispose;
};

export default mount;
