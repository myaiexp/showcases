// SVGSpace.toSVG serialises the current frame to svg text, shown in the readout
import { Create, Pt, SVGSpace } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The text below the drawing is the svg markup of the current frame, refreshed twice a second. Nothing is downloaded.' });
  const space = stage.own(new SVGSpace(stage.pane({ svg: true })).setup({ bgcolor: '#0e1220' }));
  const form = space.getForm();
  let expand = false;

  space.add((time) => {
    const R = Math.min(space.width, space.height) * 0.34;
    const ring = Create.radialPts(space.center, R, 7, time / 3000);
    form.fill('rgba(77,171,255,0.25)').stroke('#4dabff', 2).polygon(ring);
    form.fillOnly('#ffd166').points(ring, 5, 'circle');
    form.fillOnly('#ff8f5a').point(space.center, 8 + Math.sin(time / 300) * 3, 'circle');
    form.fillOnly('#fff').font(12).text(new Pt(10, 18), 'SVGSpace.toSVG()');
  });

  space.play();
  const show = (): void => {
    const text = space.toSVG(expand);
    stage.info(`toSVG( ${expand} ) -> ${text.length} characters\n\n${text.slice(0, 900)}${text.length > 900 ? '\n...' : ''}`);
  };
  stage.every(500, show);
  stage.toggle('one element per shape', { checked: expand, onChange: (v) => ((expand = v), show()) });
  stage.say('space.toSVG( expand )');
  return stage.dispose;
};

export default mount;
