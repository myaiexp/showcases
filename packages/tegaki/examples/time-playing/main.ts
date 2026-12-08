// time: { playing } pauses and resumes the engine's own clock without losing its place
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const timeAt = (playing: boolean) => ({ mode: 'uncontrolled' as const, playing, loop: true });

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The pen stops mid-letter and picks up where it left off.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '44px' : '90px';

  const engine = stage.own(new TegakiEngine(container, { text: 'Hold that thought', font: caveat, time: timeAt(true) }));

  const setPlaying = (playing: boolean): void => {
    engine.update({ time: timeAt(playing) });
    stage.say(`time: { mode: 'uncontrolled', playing: ${playing} }`);
  };
  const toggle = stage.toggle('playing', { checked: true, onChange: setPlaying });
  setPlaying(true);
  stage.every(150, () => stage.info(`engine.isPlaying ${engine.isPlaying}  currentTime ${engine.currentTime.toFixed(2)}s`));

  stage.play(async () => {
    for (;;) {
      await stage.wait(1500);
      toggle?.set(false);
      setPlaying(false);
      await stage.wait(1300);
      toggle?.set(true);
      setPlaying(true);
    }
  });
  return stage.dispose;
};

export default mount;
