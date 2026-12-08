// Minimap Overview: a small copy of the whole song under a zoomed waveform, with a window you can drag
import WaveSurfer from 'wavesurfer.js';
import MinimapPlugin from 'wavesurfer.js/dist/plugins/minimap.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click or drag the minimap to jump around; zoom the main waveform to shrink the window.' });
  const minimap = MinimapPlugin.create({ height: stage.px(44), waveColor: '#4a5575', progressColor: '#c9a94f' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(110),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      cursorColor: '#fff3c4',
      barWidth: 2,
      barGap: 1,
      minPxPerSec: stage.preview ? 24 : 60,
      plugins: [minimap],
    }),
  );

  // The minimap re-emits the waveform events of its own copy.
  minimap.on('click', (relX) => stage.say(`minimap click at ${(relX * 100).toFixed(0)}%`));
  ws.on('scroll', (start, end) => stage.info(`visible ${start.toFixed(1)}s to ${end.toFixed(1)}s of ${ws.getDuration().toFixed(0)}s`));
  stage.say('The shaded window is what the main waveform shows.');

  stage.slider('Zoom (px/s)', { min: 20, max: 200, step: 1, value: 60, onInput: (v) => ws.zoom(v) });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.drift(ws, { speed: 3 });
  return stage.dispose;
};

export default mount;
