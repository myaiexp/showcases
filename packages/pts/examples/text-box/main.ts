// form.textBox fits one line of text in a rectangle: top, middle or bottom, with a tail when cut
import { CanvasSpace, Pt, Rectangle } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: the distance from the centre sets the size of the box. Text that does not fit is cut with a tail.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let tail = '...';

  space.add(() => {
    const d = space.pointer.$subtract(space.center).$abs();
    const box = Rectangle.fromCenter(space.center, new Pt(Math.max(60, d.x * 2), Math.max(60, d.y * 2)));
    const text = 'Points, groups and geometry';

    form.fill('rgba(77,171,255,0.1)').stroke('rgba(77,171,255,0.7)', 1.5).rect(box);
    form.font(Math.min(24, space.height * 0.08), 'bold');
    // the same box three times, with three vertical alignments
    form.fillOnly('#ffd166').textBox(box, text, 'top', tail);
    form.fillOnly('#fff').textBox(box, text, 'middle', tail);
    form.fillOnly('#ff8f5a').textBox(box, text, 'bottom', tail);
    stage.info(`box ${Math.round(box[1]!.x - box[0]!.x)} x ${Math.round(box[1]!.y - box[0]!.y)}\nform.textBox( box, text, 'top' | 'middle' | 'bottom', '${tail}' )`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.select('tail', { options: [{ value: '...', label: '...' }, { value: '>>', label: '>>' }, { value: '', label: 'none' }], value: tail, onChange: (v) => (tail = v) });
  stage.say('form.textBox( box, text, verticalAlign, tail )');
  return stage.dispose;
};

export default mount;
