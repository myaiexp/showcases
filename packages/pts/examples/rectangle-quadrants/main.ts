// Rectangle.quadrants splits a rectangle in four at a point, and each piece splits again
import { CanvasSpace, Group, Pt, Rectangle } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: the first cut goes through it. Each piece is cut again at its own centre.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let depth = 3;

  space.add(() => {
    const pad = 10;
    const frame = new Group(new Pt(pad, pad), new Pt(space.width - pad, space.height - pad));
    let count = 0;
    // first level splits at the pointer (the optional second argument); deeper levels at their own centres
    const split = (rect: Group, level: number, at?: Pt): void => {
      if (level === 0) {
        count++;
        const k = (rect[0]!.x + rect[0]!.y) / (space.width + space.height);
        form.fill(`hsla(${200 + k * 160},65%,${35 + level * 5 + k * 25}%,0.9)`).stroke('#0e1220', 2).rect(rect);
        return;
      }
      Rectangle.quadrants(rect, at).forEach((q) => split(q, level - 1));
    };
    split(frame, depth, space.pointer);
    stage.info(`${count} rectangles after ${depth} levels of Rectangle.quadrants( rect, center )`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.8 });
  stage.slider('depth', { min: 1, max: 5, step: 1, value: depth, onInput: (v) => (depth = v) });
  stage.say('Rectangle.quadrants( rect, center )');
  return stage.dispose;
};

export default mount;
