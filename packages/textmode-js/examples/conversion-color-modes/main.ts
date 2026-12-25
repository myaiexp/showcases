// Sampled and fixed colours: charColorMode and cellColorMode choose where glyph and cell colours come from
import { textmode, type TextmodeImage } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { sunset, toDataUrl } from '../../shared/images.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'sampled takes the colour from the picture; fixed uses charColor() or cellColor().' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let image: TextmodeImage | undefined;
  const s = { char: 'sampled' as 'sampled' | 'fixed', cell: 'fixed' as 'sampled' | 'fixed', ink: '#ffffff', paper: '#08101c' };
  const apply = (): void => {
    image?.charColorMode(s.char).cellColorMode(s.cell).charColor(s.ink).cellColor(s.paper);
  };
  t.setup(async () => {
    image = await t.loadImage(toDataUrl(sunset()));
    image.characters(' .:-=+*#%@');
    apply();
  });
  const modes = [{ value: 'sampled' as const, label: 'sampled' }, { value: 'fixed' as const, label: 'fixed' }];
  stage.select('charColorMode', { options: modes, value: s.char, onChange: (v) => ((s.char = v), apply()) });
  stage.select('cellColorMode', { options: modes, value: s.cell, onChange: (v) => ((s.cell = v), apply()) });
  stage.color('charColor', { value: s.ink, onInput: (v) => ((s.ink = v), apply()) });
  stage.color('cellColor', { value: s.paper, onInput: (v) => ((s.paper = v), apply()) });
  if (stage.preview) {
    stage.every(1500, (i) => {
      s.char = i % 2 ? 'fixed' : 'sampled';
      s.cell = i % 4 >= 2 ? 'sampled' : 'fixed';
      s.ink = '#7dffb0';
      apply();
    });
  }

  t.draw(() => {
    t.background(0);
    if (image) t.image(image);
  });

  return stage.dispose;
};

export default mount;
