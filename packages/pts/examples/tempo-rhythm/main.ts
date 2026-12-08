// tempo.every( [2, 2, 1, 1] ): a custom rhythm of long, long, short, short
import { CanvasSpace, Pt, Shaping, Tempo } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const BEATS = [2, 2, 1, 1];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each cell is as wide as its beats. The lit cell fills as its period progresses.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const tempo = new Tempo(100);
  space.add(tempo);
  let index = 0;
  let t = 0;
  let pulse = 0;

  const rhythm = tempo.every(BEATS);
  rhythm.start((count) => {
    index = count % BEATS.length;
    pulse = 1;
  });
  rhythm.progress((_count, p) => void (t = p));

  space.add((_time, ftime) => {
    pulse = Math.max(0, pulse - ftime / 350);
    const total = BEATS.reduce((a, b) => a + b, 0);
    const pad = 12;
    const w = space.width - pad * 2;
    const h = space.height * 0.3;
    let x = pad;
    BEATS.forEach((b, i) => {
      const cw = (w * b) / total;
      const y = space.center.y - h / 2;
      form.fill('rgba(255,255,255,0.06)').stroke('rgba(255,255,255,0.3)', 1.5).rect([new Pt(x + 2, y), new Pt(x + cw - 2, y + h)]);
      if (i === index) form.fillOnly(`hsl(${190 + i * 45},80%,${58 + pulse * 18}%)`).rect([new Pt(x + 2, y), new Pt(x + 2 + (cw - 4) * Shaping.linear(t), y + h)]);
      form.fillOnly('rgba(255,255,255,0.7)').font(12).text(new Pt(x + 8, y + h + 18), `${b} beat${b > 1 ? 's' : ''}`);
      x += cw;
    });
    form.fillOnly(`rgba(255,255,255,${0.3 + pulse * 0.6})`).point(new Pt(space.center.x, space.height * 0.2), 6 + pulse * 10, 'circle');
    stage.info(`period ${index}: ${BEATS[index]} beats   progress t = ${t.toFixed(2)}`);
  });

  space.play();
  stage.say('tempo.every( [ 2, 2, 1, 1 ] ).start() and .progress()');
  return stage.dispose;
};

export default mount;
