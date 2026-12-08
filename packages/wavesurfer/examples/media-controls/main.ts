// Media Controls: mediaControls shows the browser's audio controls beside the waveform, in sync with it
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The audio element is the real player: use its controls and the waveform follows.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(70),
      waveColor: '#8aa0c8',
      progressColor: '#5c7aea',
      barWidth: 3,
      barGap: 1,
      mediaControls: true,
    }),
  );
  const show = (on: boolean): void => {
    ws.setOptions({ mediaControls: on });
    stage.info(`mediaControls: ${on}\ngetMediaElement()?.controls = ${ws.getMediaElement()?.controls}`);
  };
  stage.toggle('mediaControls', { checked: true, onChange: show });

  stage.drift(ws, { speed: 1.5 });
  stage.every(2200, (i) => {
    if (stage.preview) show(i % 2 === 1);
  });
  stage.say('mediaControls: true adds <audio controls>');
  return stage.dispose;
};

export default mount;
