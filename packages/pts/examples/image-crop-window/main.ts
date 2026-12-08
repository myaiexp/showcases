// Img.crop cuts a window out of the picture as ImageData, which form.imageData draws bright over a dimmed copy
import { CanvasSpace, Img, Num, Rectangle } from 'pts';
import type { Mount } from '@/types.ts';
import { PICTURE_H, PICTURE_W, paintPicture } from '../../shared/picture.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A window follows the pointer. The dim picture is drawn whole; the bright part is img.crop(window) as ImageData.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0b0d16', retina: true }));
  const form = space.getForm();

  let img: Img | null = null;
  let size = 90;

  Img.load(paintPicture(), { editable: true, pixelScale: 1 }).then((loaded) => {
    if (stage.disposed) loaded.dispose();
    else img = loaded;
  });
  stage.onDispose(() => img?.dispose());

  space.add(() => {
    if (!img) return;
    // the picture sits at its own size in the middle of the canvas; the crop uses picture coordinates
    const x0 = Math.round((space.width - PICTURE_W) / 2);
    const y0 = Math.round((space.height - PICTURE_H) / 2);
    form.alpha(0.35).image([x0, y0], img).alpha(1);

    const cx = Num.clamp(space.pointer.x - x0, size / 2, PICTURE_W - size / 2);
    const cy = Num.clamp(space.pointer.y - y0, size / 2, PICTURE_H - size / 2);
    const box = Rectangle.fromCenter([cx, cy], size).toBound();
    const piece = img.crop(box); // ImageData of just that rectangle
    form.imageData([x0 + box[0]!.x, y0 + box[0]!.y], piece);
    form.strokeOnly('#ffd166', 2).rect([[x0 + box[0]!.x, y0 + box[0]!.y], [x0 + box[1]!.x, y0 + box[1]!.y]]);
    stage.info(`img.crop(box) → ImageData ${piece.width} × ${piece.height} at picture [${box[0]!.x.toFixed(0)}, ${box[0]!.y.toFixed(0)}]`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1 });
  stage.slider('Window size', { min: 30, max: 160, step: 5, value: size, onInput: (v) => (size = v) });
  stage.say(stage.preview ? 'Img.crop → form.imageData' : 'form.imageData(pos, img.crop(box))');
  return stage.dispose;
};

export default mount;
