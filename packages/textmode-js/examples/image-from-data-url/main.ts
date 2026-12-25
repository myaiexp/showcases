// Image from a data URL: a painted sunset is loaded as a TextmodeImage and drawn as characters
import { textmode, type TextmodeImage } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { sunset, toDataUrl } from '../../shared/images.ts';

const RAMPS = [' .:-=+*#%@', ' .oO0@', ' .oO0@#', ' ,-~:;=!*#$@'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The picture only exists as a data: URL made in code, so loadImage() needs no file.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let image: TextmodeImage | undefined;
  let ramp = RAMPS[0]!;

  // loadImage() is async and resolves once the pixels are decoded, so it belongs in setup().
  t.setup(async () => {
    image = await t.loadImage(toDataUrl(sunset()));
    image.characters(ramp);
  });

  // The ramp runs darkest to brightest; here it is the only thing that decides which glyph a cell gets.
  const setRamp = (r: string): void => {
    ramp = r;
    image?.characters(r);
  };
  stage.select('Brightness ramp', {
    options: RAMPS.map((r) => ({ value: r, label: `"${r}"` })),
    value: ramp,
    onChange: setRamp,
  });
  if (stage.preview) stage.every(1800, (i) => setRamp(RAMPS[(i + 1) % 3]!));

  t.draw(() => {
    t.background(0);
    // With no size given, image() fits the picture into the grid and keeps its aspect ratio.
    if (image) t.image(image);
  });

  return stage.dispose;
};

export default mount;
