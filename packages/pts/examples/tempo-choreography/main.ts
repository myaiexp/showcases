// Shapes dancing in sync, every move counted in beats by one Tempo
import { CanvasSpace, Circle, Const, Create, Num, Shaping, Tempo, Triangle } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'One Tempo, four rhythms: every 1 beat the ring turns, every 2 the beads pop, every [2,1,1] the colour jumps, every 8 a wave leaves.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#10121c', retina: true }));
  const form = space.getForm();

  const tempo = new Tempo(100);
  space.add(tempo); // the space feeds it time on every frame

  const BEADS = 8;
  let spin = 0;
  let wave = 0;
  let hue = 200;
  let flash = 0;
  const pop = new Array<number>(BEADS).fill(0);
  let cycle = 0;

  // every beat: the ring turns an eighth, eased in and out
  tempo.every(1).progress((count, t) => {
    spin = (count + Shaping.cubicInOut(t)) * (Const.two_pi / BEADS);
  });

  // every 2 beats: each bead pops with an elastic overshoot, a little later than its neighbour
  for (let i = 0; i < BEADS; i++) {
    tempo.every(2).progress((_count, t) => void (pop[i] = Shaping.elasticOut(t)), -i * 55);
  }

  // a custom rhythm: long, short, short. The colour jumps at the start of each period.
  tempo.every([2, 1, 1]).start((count) => {
    hue = (count * 47 + 200) % 360;
    flash = 1;
    cycle = count % 3;
  });

  // every 8 beats: a wave leaves the centre
  tempo.every(8).progress((_count, t) => void (wave = t));

  space.add((_time, ftime) => {
    const c = space.center;
    const R = Math.min(space.width, space.height) * 0.3;
    flash = Math.max(0, flash - ftime / 400);

    // the wave
    form.strokeOnly(`hsla(${(hue + 40) % 360},85%,70%,${(1 - wave) * 0.35})`, 1.5).circle(Circle.fromCenter(c, R * 0.2 + wave * R * 1.5));
    form.strokeOnly(`hsla(${hue},85%,70%,${(1 - wave) * 0.9})`, 3).circle(Circle.fromCenter(c, R * 0.3 + wave * R * 1.9));

    // an inner ring turns the other way, one step behind the outer
    const inner = Create.radialPts(c, R * 0.55, BEADS, -spin * 1.0 - Const.half_pi);
    inner.forEach((p, i) => {
      const k = pop[(i + 4) % BEADS]!;
      form.fillOnly(`hsla(${(hue + 120 + i * 12) % 360},70%,65%,${0.35 + k * 0.5})`).point(p, 3 + k * 6, 'circle');
    });

    // the ring of beads
    const ring = Create.radialPts(c, R, BEADS, spin - Const.half_pi);
    form.strokeOnly('rgba(255,255,255,0.12)', 1).polygon(ring);
    ring.forEach((p, i) => {
      const size = 6 + pop[i]! * 9;
      form.fillOnly(`hsl(${(hue + i * 12) % 360},75%,${55 + pop[i]! * 15}%)`).point(p, size, 'circle');
      form.strokeOnly('rgba(255,255,255,0.15)', 1).line([c, p]);
    });

    // the heart: a triangle that turns a third each period of the rhythm
    const tri = Triangle.fromCenter(c, R * 0.42 + flash * 8);
    tri.rotate2D(cycle * (Const.two_pi / 3) + spin * 0.5, c);
    form.fillOnly(`hsl(${hue},70%,${48 + flash * 18}%)`).polygon(tri);
    form.fillOnly('#10121c').point(c, 4 + Num.cycle(spin / Const.two_pi) * 3, 'circle');
  });

  space.play();
  stage.say('Tempo.every(1 | 2 | [2,1,1] | 8) with Shaping');
  stage.slider('bpm', { min: 40, max: 200, step: 1, value: 100, onInput: (v) => (tempo.bpm = v) });
  return stage.dispose;
};

export default mount;
