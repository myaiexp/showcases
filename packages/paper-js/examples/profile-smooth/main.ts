// Stroke profile: smooth stops ease their values, others change in straight lines
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Same stops on both lines. Top: smooth: false, widths change linearly. Bottom: smooth: true, they ease into and out of each stop.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;
  const stop = (props: object): paper.StrokeProfileStop => new paper.StrokeProfileStop(props);

  const make = (y: number, smooth: boolean, color: string): paper.Path => {
    const p = new Path({ strokeColor: new Color(color), strokeWidth: 30, strokeCap: 'butt' });
    p.add([50, y], [510, y]);
    p.strokeProfile = [0, 0.3, 0.55, 0.8, 1].map((f, i) => (stop({ offset: f * p.length, width: i % 2 ? 0.25 : 1, smooth })));
    return p;
  };
  const linear = make(120, false, '#ff8fab');
  const eased = make(280, true, '#8fd3ff');
  scope.view.onFrame = (event: { time: number }) => {
    const bend = Math.sin(event.time) * 40;
    for (const [p, y] of [[linear, 120], [eased, 280]] as const) {
      p.segments[0]!.point.y = y - bend;
      p.segments[1]!.point.y = y + bend;
    }
  };
  return stage.dispose;
};

export default mount;
