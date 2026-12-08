// The Animation guide's first Tempo: a square changes colour each beat, a circle turns once every two
import { CanvasSpace, Const, Pt, Rectangle, Tempo } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Tempo counts beats. Left: every 1 beat the square changes colour. Right: every 2 beats the circle changes colour and turns once.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  const tempo = new Tempo(80); // 80 beats per minute, 750 ms a beat
  space.add(tempo); // the space updates the tempo on every frame

  const colors = ['#ff5a7a', '#ffd166', '#7bd88f', '#4dabff', '#b28dff'];
  let squareColor = colors[0]!;
  let circleColor = colors[1]!;
  let turn = 0;
  let beats = 0;

  tempo.every(1).start((count) => {
    squareColor = colors[count % colors.length]!;
    beats = count;
  });
  tempo.every(2).start((count) => void (circleColor = colors[(count + 2) % colors.length]!));
  tempo.every(2).progress((_count, t) => void (turn = t * Const.two_pi)); // t runs 0 to 1 in each period

  space.add(() => {
    const s = Math.min(space.width, space.height) * 0.3;
    const sq = Rectangle.fromCenter(new Pt(space.width * 0.27, space.center.y), s * 2);
    form.fillOnly(squareColor).rect(sq);

    const c = new Pt(space.width * 0.73, space.center.y);
    form.fillOnly(circleColor).point(c, s, 'circle');
    form.strokeOnly('#0e1220', 4).line([c, c.$add(new Pt(s, 0).rotate2D(turn))]);
    form.fillOnly('#0e1220').point(c.$add(new Pt(s, 0).rotate2D(turn)), 6, 'circle');
    stage.info(`beat ${beats}   rotation ${(turn / Const.two_pi).toFixed(2)} of a turn`);
  });

  space.play();
  stage.slider('bpm', { min: 40, max: 160, step: 1, value: tempo.bpm, onInput: (v) => (tempo.bpm = v) });
  stage.say('tempo.every( 1 ).start(), tempo.every( 2 ).progress( ( count, t ) => ... )');
  return stage.dispose;
};

export default mount;
