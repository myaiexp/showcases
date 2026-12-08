// Typography.fontSizeToBox makes a function that sizes text from a box's height or width
import { CanvasSpace, Pt, Rectangle, Typography } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left: font size follows the box height. Right: it follows the box width. Both boxes breathe.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let ratio = 0.5;

  space.add((time) => {
    const t = time / 1000;
    const byHeight = Typography.fontSizeToBox(ratio, true); // box -> ratio * height
    const byWidth = Typography.fontSizeToBox(ratio * 0.5, false); // box -> ratio * 0.5 * width
    const w = space.width;
    const h = space.height;

    const left = Rectangle.fromCenter(new Pt(w * 0.27, h * 0.5), new Pt(w * 0.4, h * (0.45 + 0.3 * Math.sin(t))));
    const right = Rectangle.fromCenter(new Pt(w * 0.73, h * 0.5), new Pt(w * (0.16 + 0.1 * (1 + Math.sin(t * 0.8 + 1))), h * 0.45));
    const sizes: number[] = [];
    [{ box: left, size: byHeight(left), color: '#4dabff' }, { box: right, size: byWidth(right), color: '#ff8f5a' }].forEach((b) => {
      sizes.push(b.size);
      form.fill('rgba(255,255,255,0.04)').stroke(b.color, 1.5).rect(b.box);
      form.fillOnly(b.color).font(b.size, 'bold').alignText('center').textBox(b.box, 'Pts', 'middle');
    });
    stage.info(`fontSizeToBox( ${ratio}, true )( left ) = ${sizes[0]!.toFixed(1)} px\nfontSizeToBox( ${(ratio * 0.5).toFixed(2)}, false )( right ) = ${sizes[1]!.toFixed(1)} px`);
  });

  space.play();
  stage.slider('ratio', { min: 0.2, max: 0.9, step: 0.05, value: ratio, onInput: (v) => (ratio = v) });
  stage.say('Typography.fontSizeToBox( ratio, byHeight )( box )');
  return stage.dispose;
};

export default mount;
