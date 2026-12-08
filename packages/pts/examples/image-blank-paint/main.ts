// Img.blank is an editable canvas image: brush dabs go onto it through img.getForm() and persist between frames
import { CanvasSpace, Color, Img } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Everything painted stays: the dabs are drawn on an Img, and the Img is drawn on the canvas each frame.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0b0d16', retina: true }));
  const form = space.getForm();

  let img: Img | null = null;
  let brush = stage.preview ? 6 : 14;
  let last: [number, number] | null = null;
  let dabs = 0;

  const clear = (): void => {
    img?.getForm()?.fillOnly('#10131f').rect([[0, 0], [space.width, space.height]]);
    dabs = 0;
  };

  space.add({
    start: () => {
      img = Img.blank([space.width, space.height], space, 1);
      stage.onDispose(() => img?.dispose());
      clear();
    },
    animate: (time) => {
      if (!img) return;
      const p = space.pointer;
      const painter = img.getForm()!; // a CanvasForm that draws on the Img's own canvas
      const hue = (time / 25) % 360;
      const colour = Color.oklch(0.75, 0.17, hue).toMode('rgb', true).hex;
      if (last) painter.strokeOnly(colour, brush, 'round', 'round').line([last, [p.x, p.y]]);
      painter.fillOnly(colour + '66').point(p, brush * 0.9, 'circle');
      last = [p.x, p.y];
      dabs++;
      form.image([[0, 0], [space.width, space.height]], img.current); // the Img's own canvas is the image source
      form.strokeOnly('rgba(255,255,255,0.5)', 1.5).point(p, brush * 0.9, 'circle');
      stage.info(`${dabs} dabs painted on an Img.blank([${space.width.toFixed(0)}, ${space.height.toFixed(0)}])`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.6, margin: 0.05 });
  stage.slider('Brush', { min: 4, max: 40, step: 1, value: brush, onInput: (v) => (brush = v) });
  stage.button('Clear', { onClick: clear });
  stage.every(stage.preview ? 9000 : 30000, clear);
  stage.say(stage.preview ? 'Img.blank, getForm' : 'Img.blank(size, space) → img.getForm().line(...) → form.image([0, 0], img)');
  return stage.dispose;
};

export default mount;
