// Style Wrapper and Progress: ::part(wrapper), ::part(progress) and ::part(canvases) themed from CSS
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const THEMES = ['paper', 'blueprint', 'glass'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No wavesurfer.js option is changed between themes: only CSS parts are restyled.' });
  const pane = stage.pane();
  pane.className = 'wave';
  pane.dataset.theme = 'paper';

  const ws = stage.own(
    WaveSurfer.create({
      container: pane,
      url: stage.audio('song'),
      height: stage.px(110),
      waveColor: '#556',
      progressColor: '#c0392b',
      cursorColor: '#c0392b',
      barWidth: 2,
      barGap: 1,
    }),
  );
  const theme = (t: string): void => {
    pane.dataset.theme = t;
    stage.say(`::part(wrapper), ::part(progress), ::part(canvases): ${t}`);
    stage.info(`pane.dataset.theme = '${t}'`);
  };
  stage.select('Theme', { options: THEMES.map((t) => ({ value: t, label: t })), onChange: theme });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws, { speed: 4 });
  stage.every(2200, (i) => {
    if (stage.preview) theme(THEMES[i % THEMES.length]!);
  });
  return stage.dispose;
};

export default mount;
