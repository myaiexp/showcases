// Print options: leading, tabSize, letterSpacing and markup passed as print()'s fourth argument
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Turn markup off to see the tags as literal text.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  const o = { leading: 1, tabSize: 4, letterSpacing: 0, markup: true };
  stage.slider('leading', { min: 1, max: 4, step: 1, value: 1, onInput: (v) => (o.leading = v) });
  stage.slider('tabSize', { min: 1, max: 12, step: 1, value: 4, onInput: (v) => (o.tabSize = v) });
  stage.slider('letterSpacing', { min: 0, max: 3, step: 1, value: 0, onInput: (v) => (o.letterSpacing = v) });
  stage.toggle('markup', { checked: true, onChange: (v) => (o.markup = v) });

  t.draw(() => {
    t.background(10, 12, 18);
    const { cols, rows } = t.grid!;
    // Cards sweep the options themselves.
    if (stage.preview) {
      o.leading = 1 + Math.floor(t.secs / 1.5) % 3;
      o.tabSize = 2 + (Math.floor(t.secs / 1.5) % 4) * 2;
      o.letterSpacing = Math.floor(t.secs / 3) % 2;
      o.markup = Math.floor(t.secs / 4) % 2 === 0;
    }
    t.printAlign('left', 'top');
    t.charColor(130, 255, 190);
    t.print('A\tB\tC\n[fg=#ffa040]D[/fg]\tE\tF\nG\tH\tI', Math.round(-cols * 0.4), Math.round(-rows * 0.4), o);
    stage.say(`leading ${o.leading}  tabSize ${o.tabSize}  letterSpacing ${o.letterSpacing}  markup ${o.markup}`);
  });

  return stage.dispose;
};

export default mount;
