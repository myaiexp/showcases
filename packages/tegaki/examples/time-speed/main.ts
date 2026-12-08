// time: { mode: 'uncontrolled', speed } runs the engine's own clock faster or slower
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const timeAt = (speed: number) => ({ mode: 'uncontrolled' as const, speed, loop: true });

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'speed 1 is the font’s own pace; 2 writes twice as fast.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '44px' : '90px';

  const engine = stage.own(new TegakiEngine(container, { text: 'Speed it up', font: caveat, time: timeAt(1) }));

  const setSpeed = (speed: number): void => {
    engine.update({ time: timeAt(speed) });
    stage.say(`time: { mode: 'uncontrolled', speed: ${speed} }`);
    stage.info(`timeline ${engine.duration.toFixed(2)}s at speed ${speed} = ${(engine.duration / speed).toFixed(2)}s on the wall clock`);
  };
  const slider = stage.slider('speed', { min: 0.25, max: 4, step: 0.25, value: 1, onInput: setSpeed });
  setSpeed(1);

  const speeds = [0.5, 3, 1];
  stage.every(3500, (i) => {
    const speed = speeds[i % speeds.length]!;
    slider?.set(speed);
    setSpeed(speed);
  });
  return stage.dispose;
};

export default mount;
