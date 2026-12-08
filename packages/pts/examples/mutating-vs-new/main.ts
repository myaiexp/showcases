// add changes the Pt itself; $add leaves it alone and returns a new one
import { CanvasSpace, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every 0.8 s both rows take another step, then start over.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  let step = 0;
  let start = new Pt();
  let mutated = new Pt();
  let results: Pt[] = [];
  const stride = (): number => (space.width - 80) / 6;
  const yTop = () => space.height * 0.3;
  const yBottom = () => space.height * 0.7;

  const reset = (): void => {
    start = new Pt(40, 0);
    mutated = new Pt(40, 0);
    results = [];
    step = 0;
  };

  space.add({
    start: reset,
    animate: () => {
      const rowA = yTop();
      const rowB = yBottom();
      form.font(13).fillOnly('rgba(255,255,255,0.75)');
      form.text(new Pt(14, rowA - 34), 'start.$add( step * k, 0 )   returns new Pts');
      form.text(new Pt(14, rowB - 34), 'moved.add( step, 0 )   changes moved itself');

      // top: start never moves; each $add result is a separate Pt
      form.strokeOnly('#ffd166', 2).circle([new Pt(start.x, rowA), new Pt(9, 9)]);
      results.forEach((p) => form.fillOnly('#4dabff').point(new Pt(p.x, rowA), 7, 'circle'));
      // bottom: one Pt, moved in place; the ring marks where it began
      form.strokeOnly('#ffd166', 2).circle([new Pt(40, rowB), new Pt(9, 9)]);
      form.fillOnly('#ff8f5a').point(new Pt(mutated.x, rowB), 7, 'circle');
      if (step > 0) form.strokeOnly('rgba(255,143,90,0.5)', 1.5).line([new Pt(40, rowB), new Pt(mutated.x, rowB)]);
    },
  });

  stage.every(800, () => {
    step++;
    if (step > 6) return reset();
    results.push(start.$add(stride() * step, 0)); // start is untouched
    mutated.add(stride(), 0); // mutated is the same Pt, now further along
    stage.info(`start.x = ${start.x}   (still where it began)\nmutated.x = ${mutated.x}   (moved ${step} times)\nresults: ${results.map((p) => p.x).join(', ')}`);
  });

  space.play();
  stage.say('$add returns a new Pt; add mutates');
  return stage.dispose;
};

export default mount;
