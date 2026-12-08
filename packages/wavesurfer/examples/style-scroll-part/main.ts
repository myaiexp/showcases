// Style the Scroll Container: ::part(scroll) styles the scrollbar and box of a zoomed waveform
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const THEMES = ['chunky', 'thin', 'tinted'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A zoomed waveform scrolls inside the scroll part; its scrollbar and background are plain CSS.' });
  const pane = stage.pane();
  pane.className = 'wave';
  pane.dataset.theme = 'chunky';

  const ws = stage.own(
    WaveSurfer.create({
      container: pane,
      url: stage.audio('song'),
      height: stage.px(90),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 2,
      barGap: 1,
      minPxPerSec: stage.preview ? 30 : 60,
    }),
  );
  const theme = (t: string): void => {
    pane.dataset.theme = t;
    stage.say(`::part(scroll): ${t}`);
    stage.info(`pane.dataset.theme = '${t}'`);
  };
  stage.select('Scroll style', { options: THEMES.map((t) => ({ value: t, label: t })), onChange: theme });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws, { speed: 6 });
  stage.every(2400, (i) => {
    if (stage.preview) theme(THEMES[i % THEMES.length]!);
  });
  return stage.dispose;
};

export default mount;
