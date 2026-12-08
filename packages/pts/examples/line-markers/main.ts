// Line.fromAngle, Line.subpoints and Line.marker on a spinning line
import { CanvasSpace, Const, Line, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Three lines made with Line.fromAngle, each with evenly spaced subpoints and an arrow or tick marker.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let count = 5;

  space.add((time) => {
    const t = time / 1000;
    const L = Math.min(space.width, space.height) * 0.4;
    const graphics = ['arrow', 'line', 'arrow'];
    [0, 1, 2].forEach((i) => {
      const anchor = new Pt(space.width * (0.2 + i * 0.3), space.height * 0.5);
      const angle = t * 0.5 + (i * Const.two_pi) / 3;
      // a Group of 2 Pts: the anchor, and a Pt L away at that angle
      const line = Line.fromAngle(anchor, angle, L * (0.7 + 0.2 * i));
      const hue = 200 + i * 55;

      form.strokeOnly(`hsl(${hue},75%,65%)`, 2).line(line);
      // subpoints: evenly spaced Pts between the ends (the ends excluded)
      form.fillOnly('#fff').points(Line.subpoints(line, count), 3, 'circle');
      // marker: a graphic placed at the end (atTail true) or at the start (false)
      form.fill(`hsl(${hue},75%,65%)`).stroke(`hsl(${hue},75%,65%)`, 2).polygon(Line.marker(line, [7, 14], graphics[i]!, i !== 2));
      form.fillOnly('#fff').point(anchor, 3, 'circle');
    });
    stage.info(`Line.subpoints( line, ${count} ) -> ${count} Pts between the ends\nLine.marker( line, [7, 14], 'arrow' | 'line', atTail )`);
  });

  space.play();
  stage.slider('subpoints', { min: 1, max: 12, step: 1, value: count, onInput: (v) => (count = v) });
  stage.say('Line.fromAngle, Line.subpoints( line, n ), Line.marker( line, size )');
  return stage.dispose;
};

export default mount;
