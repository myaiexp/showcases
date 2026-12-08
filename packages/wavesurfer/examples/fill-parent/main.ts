// Fill Parent and Zoom: fillParent stretches a short clip to the container, minPxPerSec sets its width otherwise
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The tinted box is the container. With fillParent off, an 8-second clip at 20 px/s is only 160 px wide.' });
  const pane = stage.pane();
  pane.style.background = 'rgba(100,120,170,0.18)';
  const ws = stage.own(
    WaveSurfer.create({
      container: pane,
      url: stage.audio('melody'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
      minPxPerSec: 20,
      fillParent: true,
    }),
  );
  const set = (o: Parameters<typeof ws.setOptions>[0]): void => {
    ws.setOptions(o);
    stage.info(`fillParent ${ws.options.fillParent}  minPxPerSec ${ws.options.minPxPerSec}`);
    stage.say(`fillParent: ${ws.options.fillParent}`);
  };
  stage.toggle('fillParent', { checked: true, onChange: (v) => set({ fillParent: v }) });
  stage.slider('minPxPerSec', { min: 0, max: 120, step: 1, value: 20, onInput: (v) => set({ minPxPerSec: v }) });

  stage.drift(ws, { speed: 1.5 });
  stage.every(2200, (i) => {
    if (stage.preview) set({ fillParent: i % 2 === 1 });
  });
  return stage.dispose;
};

export default mount;
