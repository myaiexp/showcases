// Hover Label Options: labelBackground, labelColor, labelSize and labelPreferLeft style the time that follows the pointer
import WaveSurfer from 'wavesurfer.js';
import HoverPlugin, { type HoverPluginOptions } from 'wavesurfer.js/dist/plugins/hover.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createGhost } from '../../shared/ghost.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move over the waveform. Options are read once, so each change registers a new Hover plugin.' });
  let labelSize = stage.preview ? 13 : 16;
  let labelBackground = '#f2c14e';
  let labelColor = '#1a1a1a';
  let labelPreferLeft = false;

  const make = (): HoverPluginOptions => ({ lineColor: '#fff3c4', labelBackground, labelColor, labelSize, labelPreferLeft });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(140),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [],
    }),
  );

  let hover = ws.registerPlugin(HoverPlugin.create(make()));
  const rebuild = (): void => {
    hover.destroy();
    hover = ws.registerPlugin(HoverPlugin.create(make()));
    stage.say(`labelSize ${labelSize}, labelPreferLeft ${labelPreferLeft}`);
  };
  stage.slider('labelSize (px)', { min: 9, max: 28, step: 1, value: labelSize, onInput: (v) => ((labelSize = v), rebuild()) });
  stage.color('labelBackground', { value: labelBackground, onInput: (hex) => ((labelBackground = hex), rebuild()) });
  stage.color('labelColor', { value: labelColor, onInput: (hex) => ((labelColor = hex), rebuild()) });
  stage.toggle('labelPreferLeft', { checked: false, onChange: (on) => ((labelPreferLeft = on), rebuild()) });
  hover.on('hover', (x) => stage.info(`hover: relX ${x.toFixed(3)} = ${(x * ws.getDuration()).toFixed(2)}s`));
  stage.say('A yellow label with dark text.');

  if (stage.preview) {
    createGhost(stage, ws.getWrapper()).wander();
    stage.every(4000, (i) => ((labelPreferLeft = i % 2 === 1), rebuild()));
  }
  stage.drift(ws, { speed: 0.7 });
  return stage.dispose;
};

export default mount;
