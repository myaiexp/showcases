// Error Event: a Blob that is not audio ends in the error event and the error load phase
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The failed decode is reported through the error event, not thrown out of create().' });
  const good = stage.audio('melody');
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: good,
      height: stage.px(90),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
    }),
  );

  const report = (note: string): void => {
    stage.info(`${note}\nloadPhase: ${ws.getState().loadPhase.value}`);
    stage.say(note);
  };
  ws.on('ready', () => report('ready: the clip decoded'));
  ws.on('error', (err) => report(`error: ${err.name || 'Error'}: ${err.message}`.slice(0, 120)));

  const bad = (): void => {
    // Plain text is not audio, so decoding it fails.
    ws.loadBlob(new Blob(['this is not audio'], { type: 'text/plain' })).catch(() => undefined);
  };
  const fix = (): void => {
    ws.load(good).catch(() => undefined);
  };
  stage.button('loadBlob(not audio)', { onClick: bad });
  stage.button('Reload good clip', { onClick: fix });

  stage.drift(ws);
  stage.every(2500, (i) => {
    if (stage.preview) (i % 2 ? fix : bad)();
  });
  return stage.dispose;
};

export default mount;
