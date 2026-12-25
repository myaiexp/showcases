// Layers with different glyph sizes: one sketch mixes a coarse and a fine character grid
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { sunset, toDataUrl } from '../../shared/images.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each layer has its own fontSize, so its grid has its own cell size.' });
  const base = stage.preview ? 12 : 18;
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(base) }));

  // The fine layer uses a smaller fontSize: more, smaller cells over the same canvas.
  const fine = t.layers.add({ fontSize: stage.fontSize(Math.round(base / 2)), blendMode: t.BLEND_SCREEN, opacity: 0.85 });
  let image: Awaited<ReturnType<typeof t.loadImage>> | undefined;

  t.setup(async () => {
    image = await t.loadImage(toDataUrl(sunset()));
    image.characters(' .:-=+*#%@');
  });
  stage.slider('Fine layer fontSize', { min: 6, max: 24, step: 1, value: Math.round(base / 2), onInput: (v) => fine.fontSize(stage.fontSize(v)) });

  t.draw(() => {
    t.background(4, 6, 16);
    // The same image is converted through the base layer's coarse glyph grid...
    if (image) t.image(image);
  });
  fine.draw(() => {
    t.clear();
    // ...and a second time through the fine layer: the sizes of the cells differ, the picture is the same.
    if (image) t.image(image);
    stage.say(`base grid ${t.layers.base.grid!.cols}x${t.layers.base.grid!.rows}, fine grid ${fine.grid!.cols}x${fine.grid!.rows}`);
  });

  return stage.dispose;
};

export default mount;
