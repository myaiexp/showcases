// Flip, invert and rotate a source: the conversion result changes, the picture itself does not
import { textmode, type TextmodeImage } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { portrait, toDataUrl } from '../../shared/images.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'invert, flipX, flipY and charRotation all act on the generated glyph cells.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let image: TextmodeImage | undefined;
  const flags = { invert: false, flipX: false, flipY: false, rotation: 0 };
  // One call pushes every flag; the setters chain because each returns the source.
  const apply = (): void => {
    image?.invert(flags.invert).flipX(flags.flipX).flipY(flags.flipY).charRotation(flags.rotation);
  };

  t.setup(async () => {
    image = await t.loadImage(toDataUrl(portrait()));
    image.characters(' .:-=+*#%@');
    apply();
  });

  stage.toggle('invert', { checked: false, onChange: (v) => ((flags.invert = v), apply()) });
  stage.toggle('flipX', { checked: false, onChange: (v) => ((flags.flipX = v), apply()) });
  stage.toggle('flipY', { checked: false, onChange: (v) => ((flags.flipY = v), apply()) });
  stage.slider('charRotation (degrees)', { min: 0, max: 360, step: 15, value: 0, onInput: (v) => ((flags.rotation = v), apply()) });
  // Cards step through the combinations by themselves.
  if (stage.preview) {
    stage.every(900, (i) => {
      flags.invert = !!(i & 1);
      flags.flipX = !!(i & 2);
      flags.flipY = !!(i & 4);
      flags.rotation = (i >> 3) % 2 ? 90 : 0;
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
