// form.paragraphBox wraps multi-line text inside a rectangle, with line height, alignment and crop
import { CanvasSpace, Pt, Rectangle } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

type Align = 'top' | 'middle' | 'bottom';

const COPY =
  'A Space is the paper, a Form is the pencil, and Pts are the ideas you connect.\n\nGive text a box and it wraps itself: words break at the edge, lines stack at the line height, and whatever does not fit is cropped.';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer to change the size of the box.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let lineHeight = 1.5;
  let align: Align = 'middle';
  let crop = true;

  space.add(() => {
    const d = space.pointer.$subtract(space.center).$abs();
    const box = Rectangle.fromCenter(space.center, new Pt(Math.max(space.width * 0.4, d.x * 2), Math.max(space.height * 0.4, d.y * 2)));
    form.fill('rgba(255,255,255,0.05)').stroke('rgba(255,255,255,0.4)', 1.5).rect(box);
    form.fillOnly('#e8e8f0').font(Math.min(15, Math.max(11, space.width * 0.032)));
    form.paragraphBox(box, COPY, lineHeight, align, crop);
    stage.info(`form.paragraphBox( box, text, ${lineHeight}, '${align}', ${crop} )\nbox ${Math.round(box[1]!.x - box[0]!.x)} x ${Math.round(box[1]!.y - box[0]!.y)}`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.8 });
  stage.slider('line height', { min: 1, max: 2.2, step: 0.1, value: lineHeight, onInput: (v) => (lineHeight = v) });
  stage.select<Align>('align', { options: [{ value: 'top', label: 'top' }, { value: 'middle', label: 'middle' }, { value: 'bottom', label: 'bottom' }], value: align, onChange: (v) => (align = v) });
  stage.toggle('crop', { checked: crop, onChange: (v) => (crop = v) });
  stage.say('form.paragraphBox( box, text, lineHeight, verticalAlign, crop )');
  return stage.dispose;
};

export default mount;
