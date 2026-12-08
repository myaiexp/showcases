// Auto Scroll and Center: at a high minPxPerSec, autoScroll and autoCenter decide how the view follows the cursor
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Play, then switch autoCenter off: the cursor now travels across before the view jumps.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 2,
      barGap: 1,
      minPxPerSec: stage.preview ? 40 : 80,
      autoScroll: true,
      autoCenter: true,
    }),
  );
  const set = (o: Parameters<typeof ws.setOptions>[0]): void => {
    ws.setOptions(o);
    stage.info(`autoScroll ${ws.options.autoScroll}  autoCenter ${ws.options.autoCenter}  hideScrollbar ${ws.options.hideScrollbar ?? false}`);
  };
  stage.toggle('autoScroll', { checked: true, onChange: (v) => set({ autoScroll: v }) });
  stage.toggle('autoCenter', { checked: true, onChange: (v) => set({ autoCenter: v }) });
  stage.toggle('hideScrollbar', { checked: false, onChange: (v) => set({ hideScrollbar: v }) });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws, { speed: 5 });
  stage.say('minPxPerSec: the view follows the cursor');
  return stage.dispose;
};

export default mount;
