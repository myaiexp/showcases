// Style the Cursor: ::part(cursor) restyles the playhead from CSS, switched by a data attribute
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const THEMES = ['glow', 'dashed', 'handle'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The waveform sits in a shadow root, so page CSS reaches only the parts it exposes: scroll, wrapper, canvases, progress, cursor.' });
  const pane = stage.pane();
  pane.className = 'wave';
  pane.dataset.theme = 'glow';

  const ws = stage.own(
    WaveSurfer.create({
      container: pane,
      url: stage.audio('melody'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#5c7aea',
      cursorColor: '#f6ad55',
      cursorWidth: 3,
      barWidth: 3,
      barGap: 1,
    }),
  );
  const theme = (t: string): void => {
    pane.dataset.theme = t;
    stage.say(`.wave[data-theme='${t}']::part(cursor)`);
    stage.info(`pane.dataset.theme = '${t}'\nstyle.css has ::part(cursor) rules for each theme`);
  };
  stage.select('Cursor style', { options: THEMES.map((t) => ({ value: t, label: t })), onChange: theme });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws, { speed: 1.5 });
  stage.every(2000, (i) => {
    if (stage.preview) theme(THEMES[i % THEMES.length]!);
  });
  return stage.dispose;
};

export default mount;
