// Image sized in grid cells: image() with explicit width and height, and the source's own size properties
import { textmode, type TextmodeImage } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { portrait, toDataUrl } from '../../shared/images.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Size is in grid cells, so one cell is about twice as tall as it is wide.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let image: TextmodeImage | undefined;
  let scale = 1;
  stage.slider('Scale of the fitted size', { min: 0.2, max: 1.2, step: 0.05, value: 1, onInput: (v) => (scale = v) });

  t.setup(async () => {
    image = await t.loadImage(toDataUrl(portrait()));
    image.characters(' .:-=+*#%@');
    stage.say(`${image.originalWidth}x${image.originalHeight} px, fits ${image.width}x${image.height} cells`);
  });

  t.draw(() => {
    t.background(10, 14, 24);
    if (!image) return;
    // In a card the scale breathes by itself; in the full view the slider sets it.
    if (stage.preview) scale = 0.65 + 0.35 * Math.sin(t.secs * 1.2);
    // width/height are the grid cells that best fit the picture; originalWidth/Height are its pixels.
    t.image(image, Math.max(1, Math.round(image.width * scale)), Math.max(1, Math.round(image.height * scale)));
  });

  return stage.dispose;
};

export default mount;
