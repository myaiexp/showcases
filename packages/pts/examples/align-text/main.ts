// form.alignText sets the horizontal alignment; textBox sets the vertical one: nine cells
import { CanvasSpace, Create } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const H = ['left', 'center', 'right'] as const;
const V = ['top', 'middle', 'bottom'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each cell calls alignText( horizontal ) and then textBox( cell, text, vertical ). The lit cell moves along.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  space.add((time) => {
    const cells = Create.gridCells(space.innerBound, 3, 3);
    const lit = Math.floor(time / 700) % 9;
    form.font(Math.max(10, Math.min(14, space.width / 24)));
    cells.forEach((cell, i) => {
      const box = [cell[0]!.$add(4, 4), cell[1]!.$subtract(4, 4)];
      const h = H[i % 3]!;
      const v = V[Math.floor(i / 3)]!;
      form.fill(i === lit ? 'rgba(255,209,102,0.22)' : 'rgba(255,255,255,0.05)').stroke(i === lit ? '#ffd166' : 'rgba(255,255,255,0.2)', 1.5).rect(box);
      form.fillOnly(i === lit ? '#fff' : 'rgba(255,255,255,0.7)').alignText(h).textBox(box, `${h} / ${v}`, v);
    });
    stage.info(`alignText( '${H[lit % 3]}' ).textBox( cell, text, '${V[Math.floor(lit / 3)]}' )`);
  });

  space.play();
  stage.say('form.alignText( align ).textBox( box, text, valign )');
  return stage.dispose;
};

export default mount;
