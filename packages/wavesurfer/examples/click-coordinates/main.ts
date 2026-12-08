// Click Coordinates: click and dblclick pass relative x and y from 0 to 1, drawn here as markers and turned into times
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createGhost } from '../../shared/ghost.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click and double-click the waveform. A double-click also counts as two clicks.' });
  const pane = stage.pane();
  const ws = stage.own(
    WaveSurfer.create({
      container: pane,
      url: stage.audio('beat'),
      height: stage.px(130),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
    }),
  );

  // Markers are placed by the coordinates the events report, as percentages of the pane.
  const mark = (x: number, y: number, kind: 'click' | 'dblclick'): void => {
    const dot = document.createElement('div');
    const size = kind === 'click' ? 12 : 22;
    dot.style.cssText = `position:absolute;left:${x * 100}%;top:${y * 100}%;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;
      border-radius:50%;z-index:25;pointer-events:none;border:2px solid ${kind === 'click' ? '#4fd1c5' : '#f6ad55'};
      background:${kind === 'click' ? 'rgba(79,209,197,0.35)' : 'transparent'}`;
    pane.append(dot);
    stage.after(1600, () => dot.remove());
    stage.info(`${kind}(${x.toFixed(3)}, ${y.toFixed(3)})\n= ${(x * ws.getDuration()).toFixed(2)} s into the clip, ${(y * 100).toFixed(0)} % down`);
    stage.say(`${kind}(${x.toFixed(2)}, ${y.toFixed(2)})`);
  };
  ws.on('click', (x, y) => mark(x, y, 'click'));
  ws.on('dblclick', (x, y) => mark(x, y, 'dblclick'));

  if (stage.preview) {
    const ghost = createGhost(stage, ws.getWrapper());
    stage.play(async () => {
      for (let i = 0; ; i++) {
        while (!ws.getDuration()) await stage.wait(100);
        const r = ws.getWrapper().getBoundingClientRect();
        const x = r.width * (0.2 + 0.6 * ((i * 0.37) % 1));
        const y = r.height * (0.3 + 0.4 * ((i * 0.61) % 1));
        if (i % 2) await ghost.doubleTap(x, y);
        else await ghost.tap(x, y);
        await stage.wait(900);
      }
    });
  }
  return stage.dispose;
};

export default mount;
