// Group.interpolate( t ) finds the Pt that is a fraction t of the way along a polyline
import { CanvasSpace, Group, Num, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The path is a Group of 6 Pts. The dots are path.interpolate( t ) for t from 0 to 1.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let dots = 9;

  space.add((time) => {
    const w = space.width;
    const h = space.height;
    const t = time / 1000;
    const path = new Group(
      ...[0, 1, 2, 3, 4, 5].map((i) => new Pt(w * (0.08 + i * 0.168), h * (0.5 + 0.32 * Math.sin(t * 0.6 + i * 1.5) * (i % 2 ? 1 : -1)))),
    );
    form.strokeOnly('rgba(255,255,255,0.35)', 2).line(path);
    form.fillOnly('rgba(255,255,255,0.5)').points(path, 3, 'square');

    // evenly spaced values of t, all sliding together, wrapping at the end of the path
    const slide = (t * 0.12) % 1;
    for (let i = 0; i < dots; i++) {
      const u = (i / dots + slide) % 1;
      const p = path.interpolate(u);
      const size = 3 + Num.cycle(u) * 9;
      form.fillOnly(`hsl(${u * 300 + 180},80%,65%)`).point(p, size, 'circle');
    }
    stage.info(`path.interpolate( ${slide.toFixed(2)} ) = ${path.interpolate(slide).$round().toString()}`);
  });

  space.play();
  stage.slider('dots', { min: 2, max: 40, step: 1, value: dots, onInput: (v) => (dots = v) });
  stage.say('path.interpolate( t )');
  return stage.dispose;
};

export default mount;
