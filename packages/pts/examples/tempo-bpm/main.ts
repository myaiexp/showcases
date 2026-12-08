// Setting tempo.bpm changes the speed of everything counted by that Tempo
import { CanvasSpace, Num, Pt, Shaping, Tempo } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer left and right: its x position sets the bpm of the metronome.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const tempo = new Tempo(60);
  space.add(tempo);
  let swing = 0;
  let flash = 0;

  // each beat the pendulum swings to the other side
  tempo.every(1).progress((count, t) => void (swing = (count % 2 ? 1 - Shaping.sineInOut(t) : Shaping.sineInOut(t)) * 2 - 1));
  tempo.every(1).start(() => void (flash = 1));

  space.add((_time, ftime) => {
    // x position of the pointer to bpm
    tempo.bpm = Num.mapToRange(Num.clamp(space.pointer.x, 0, space.width), 0, space.width, 30, 220);
    flash = Math.max(0, flash - ftime / 200);
    const top = new Pt(space.center.x, space.height * 0.12);
    const len = space.height * 0.62;
    const tip = top.$add(new Pt(0, len).rotate2D(swing * 0.7, new Pt(0, 0)));
    form.strokeOnly('rgba(255,255,255,0.12)', 1).line([top, top.$add(0, len)]);
    form.strokeOnly('#ffd166', 3).line([top, tip]);
    form.fillOnly(flash > 0.2 ? '#fff' : '#ffd166').point(tip, 12 + flash * 8, 'circle');
    form.fillOnly('rgba(255,255,255,0.7)').font(14).text(new Pt(10, 20), `${Math.round(tempo.bpm)} bpm`);
    stage.info(`tempo.bpm = ${tempo.bpm.toFixed(1)}   tempo.ms = ${tempo.ms.toFixed(0)} ms per beat`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.7 });
  stage.say('tempo.bpm = Num.mapToRange( pointer.x, ... )');
  return stage.dispose;
};

export default mount;
