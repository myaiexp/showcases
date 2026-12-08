// Empty the Waveform: empty() clears the drawing, load() brings a clip back
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'empty() is a load of a one-sample silent clip, so it also fires the load events.' });
  const src = stage.audio('melody');

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: src,
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 2,
      barRadius: 2,
    }),
  );
  const status = (): void => stage.info(`getDuration() ${ws.getDuration().toFixed(3)} s`);
  ws.on('ready', status);
  const clear = (): void => {
    ws.empty();
    stage.say('empty(): nothing to draw');
  };
  const fill = (): void => {
    ws.load(src).catch(() => undefined);
    stage.say('load(url): the clip is back');
  };

  stage.button('empty()', { onClick: clear });
  stage.button('load(url)', { onClick: fill });

  stage.drift(ws, { speed: 1.5 });
  stage.every(2400, (i) => (i % 2 ? fill() : clear()));
  return stage.dispose;
};

export default mount;
