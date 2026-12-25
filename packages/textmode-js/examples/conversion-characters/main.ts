// Character ramps: characters() maps source brightness to glyphs, darkest first, through the active font
import { textmode, type TextmodeImage } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { sunset, toDataUrl } from '../../shared/images.ts';

const PRESETS = [' .:-=+*#%@', ' .,:;+xX#@', ' _-~=<>[]{}#', ' 01', '@%#*+=-:. '];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type any characters, darkest first. The last one in the string is used for the brightest pixels.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let image: TextmodeImage | undefined;
  let ramp = PRESETS[0]!;
  const setRamp = (r: string): void => {
    if (r.length === 0) return;
    ramp = r;
    image?.characters(r);
    stage.say(`characters("${r}")`);
  };
  t.setup(async () => {
    image = await t.loadImage(toDataUrl(sunset()));
    image.charColor(255, 220, 160).charColorMode('fixed');
    setRamp(ramp);
  });
  stage.select('Preset', { options: PRESETS.map((r) => ({ value: r, label: `"${r}"` })), value: ramp, onChange: setRamp });
  stage.text('Custom ramp', { value: ramp, onChange: setRamp, size: 14 });
  if (stage.preview) stage.every(1600, (i) => setRamp(PRESETS[i % PRESETS.length]!));

  t.draw(() => {
    t.background(0);
    if (image) t.image(image);
  });

  return stage.dispose;
};

export default mount;
