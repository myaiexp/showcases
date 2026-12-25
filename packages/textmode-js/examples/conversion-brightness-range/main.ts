// Brightness range: brightnessRange() converts only the pixels whose brightness is inside a byte range
import { textmode, type TextmodeImage } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { portrait, toDataUrl } from '../../shared/images.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pixels outside the range are skipped, so the layer behind shows through.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let image: TextmodeImage | undefined;
  let start = 60;
  let end = 200;
  const apply = (): void => void image?.brightnessRange(Math.min(start, end), Math.max(start, end));
  t.setup(async () => {
    image = await t.loadImage(toDataUrl(portrait()));
    image.characters(' .:-=+*#%@');
    apply();
  });
  stage.slider('start (0..255)', { min: 0, max: 255, step: 5, value: start, onInput: (v) => ((start = v), apply()) });
  stage.slider('end (0..255)', { min: 0, max: 255, step: 5, value: end, onInput: (v) => ((end = v), apply()) });

  t.draw(() => {
    // A dotted backdrop makes the skipped pixels visible.
    t.background(20, 24, 50);
    t.char('.');
    t.charColor(70, 90, 150);
    t.rect(t.grid!.cols, t.grid!.rows);
    if (stage.preview) {
      start = 100 + 90 * Math.sin(t.secs * 1.2);
      end = Math.min(255, start + 90);
      apply();
    }
    if (image) t.image(image);
  });

  return stage.dispose;
};

export default mount;
