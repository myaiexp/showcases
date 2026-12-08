// Group.zipSlice turns a Group of Pts into columns: all the x values, all the y values
import { CanvasSpace, Group, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each Pt is a row [x, y]. zipSlice( 0 ) collects the x column, zipSlice( 1 ) the y column.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const N = stage.preview ? 14 : 22;

  space.add((time) => {
    const t = time / 1000;
    const pad = 28;
    // wandering Pts: a Lissajous-like cloud
    const pts = Group.fromPtArray(
      Array.from({ length: N }, (_, i) => new Pt(pad + (i * (space.width - pad * 2)) / (N - 1) + Math.sin(t * 0.9 + i) * 14, space.center.y + Math.sin(t * 0.7 + i * 0.8) * (space.height * 0.28))),
    );

    const xs = pts.zipSlice(0); // one Pt holding every x value
    const ys = pts.zipSlice(1);
    const xMin = xs.minValue().value;
    const xMax = xs.maxValue().value;
    const yMin = ys.minValue().value;
    const yMax = ys.maxValue().value;

    // the bounding box that the two columns describe
    form.fill('rgba(255,255,255,0.04)').stroke('rgba(255,255,255,0.3)', 1).dash().rect([new Pt(xMin, yMin), new Pt(xMax, yMax)]);
    form.dash(false);
    // rug marks: each x value lifted to the top edge, each y value pushed to the left edge
    xs.toArray().forEach((x) => form.strokeOnly('#4dabff', 2).line([new Pt(x, 2), new Pt(x, 12)]));
    ys.toArray().forEach((y) => form.strokeOnly('#ff8f5a', 2).line([new Pt(2, y), new Pt(12, y)]));
    form.fillOnly('#fff').points(pts, 3.5, 'circle');
    form.strokeOnly('#4dabff', 2).line([new Pt(xMin, 14), new Pt(xMax, 14)]);
    form.strokeOnly('#ff8f5a', 2).line([new Pt(14, yMin), new Pt(14, yMax)]);

    stage.info(`pts.zipSlice( 0 ) = ${xs.toArray().slice(0, 5).map((n) => n.toFixed(0)).join(', ')}, ...  range ${xMin.toFixed(0)} to ${xMax.toFixed(0)}\npts.zipSlice( 1 ) = ${ys.toArray().slice(0, 5).map((n) => n.toFixed(0)).join(', ')}, ...  range ${yMin.toFixed(0)} to ${yMax.toFixed(0)}\npts.$zip() = ${pts.$zip().length} Pts of ${pts.length} values`);
  });

  space.play();
  stage.say('pts.zipSlice( 0 ) and pts.zipSlice( 1 ) with minValue / maxValue');
  return stage.dispose;
};

export default mount;
