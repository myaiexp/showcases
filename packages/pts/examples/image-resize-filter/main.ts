// An editable Img resized with resize() and restyled with filter(), then drawn beside the untouched original
import { CanvasSpace, Img } from 'pts';
import type { Mount } from '@/types.ts';
import { PICTURE_H, PICTURE_W, paintPicture } from '../../shared/picture.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each tile is its own Img loaded from the same painted picture. The edits happen on its canvas, not on the original.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0b0d16', retina: true }));
  const form = space.getForm();

  const url = paintPicture();
  const tiles: { label: string; img: Img | null }[] = [
    { label: 'original', img: null },
    { label: 'resize([0.3, 0.3], true)', img: null },
    { label: 'filter(blur)', img: null },
    { label: 'filter(grayscale + contrast)', img: null },
  ];
  let blur = 4;
  let scale = 0.3;

  // Every edit starts from a fresh load, because resize and filter change the Img's canvas in place.
  const build = async (): Promise<void> => {
    const loaded = await Promise.all(tiles.map(() => Img.load(url, { editable: true, pixelScale: 1 })));
    if (stage.disposed) return loaded.forEach((i) => i.dispose());
    tiles.forEach((t) => t.img?.dispose());
    loaded[1]!.resize([scale, scale], true);
    loaded[2]!.filter(`blur(${blur}px) saturate(160%)`);
    loaded[3]!.filter('grayscale(100%) contrast(180%)');
    loaded.forEach((img, i) => (tiles[i]!.img = img));
  };
  void build();
  stage.onDispose(() => tiles.forEach((t) => t.img?.dispose()));

  space.add(() => {
    const cols = 2;
    const cw = space.width / cols;
    const ch = space.height / 2;
    tiles.forEach((t, i) => {
      if (!t.img) return;
      const x = (i % cols) * cw;
      const y = Math.floor(i / cols) * ch;
      const fit = Math.min((cw - 8) / PICTURE_W, (ch - (stage.preview ? 6 : 22)) / PICTURE_H);
      // drawing into a rectangle scales whatever size the Img's canvas has
      const w = PICTURE_W * fit * (i === 1 ? scale / 0.3 * 0.55 : 1);
      const h = PICTURE_H * fit * (i === 1 ? scale / 0.3 * 0.55 : 1);
      form.image([[x + (cw - w) / 2, y + 3], [x + (cw + w) / 2, y + 3 + h]], t.img.current);
      if (!stage.preview) form.font(11).fillOnly('#9fb0d8').text([x + 8, y + ch - 6], t.label);
    });
    const r = tiles[1]!.img;
    stage.info(r ? `resized canvas: ${r.canvasSize.x.toFixed(0)} × ${r.canvasSize.y.toFixed(0)}  (original ${PICTURE_W} × ${PICTURE_H})` : 'loading…');
  });

  space.bindMouse().bindTouch().play();
  stage.slider('Blur (px)', { min: 0, max: 14, step: 1, value: blur, onInput: (v) => ((blur = v), void build()) });
  stage.slider('Scale', { min: 0.1, max: 1, step: 0.05, value: scale, onInput: (v) => ((scale = v), void build()) });
  stage.say(stage.preview ? 'img.resize, img.filter' : 'img.resize([0.3, 0.3], true) · img.filter("blur(4px) saturate(160%)")');
  return stage.dispose;
};

export default mount;
