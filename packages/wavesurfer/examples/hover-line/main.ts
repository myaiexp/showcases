// Hover Line Style: lineColor and lineWidth draw the vertical guide under the pointer
import WaveSurfer from 'wavesurfer.js';
import HoverPlugin, { type HoverPluginOptions } from 'wavesurfer.js/dist/plugins/hover.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createGhost } from '../../shared/ghost.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'lineWidth takes pixels (a number) or any CSS length (a string). Without lineColor it borrows the cursor colour.' });
  let lineWidth = 3;
  let lineColor = '#ff7a59';

  const make = (): HoverPluginOptions => ({ lineColor, lineWidth, labelBackground: lineColor, labelColor: '#111' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(140),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      cursorColor: '#ffffff',
      barWidth: 2,
      barGap: 1,
      plugins: [],
    }),
  );

  let hover = ws.registerPlugin(HoverPlugin.create(make()));
  const rebuild = (): void => {
    hover.destroy();
    hover = ws.registerPlugin(HoverPlugin.create(make()));
    stage.say(`lineWidth ${lineWidth}, lineColor ${lineColor}`);
  };
  stage.slider('lineWidth (px)', { min: 1, max: 12, step: 1, value: lineWidth, onInput: (v) => ((lineWidth = v), rebuild()) });
  stage.color('lineColor', { value: lineColor, onInput: (hex) => ((lineColor = hex), rebuild()) });
  stage.say(`lineWidth ${lineWidth}, lineColor ${lineColor}`);

  if (stage.preview) {
    createGhost(stage, ws.getWrapper()).wander({ speed: 1.3 });
    const widths = [1, 3, 6, 10];
    const colors = ['#ff7a59', '#4cc9f0', '#7ee0a8', '#c77dff'];
    stage.every(2500, (i) => {
      lineWidth = widths[i % 4]!;
      lineColor = colors[i % 4]!;
      rebuild();
    });
  }
  stage.drift(ws, { speed: 0.7 });
  return stage.dispose;
};

export default mount;
