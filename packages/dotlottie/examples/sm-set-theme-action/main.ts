// A .lottie with three themes and a machine whose Click interactions switch between them
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { rgb } from '../../shared/lottie.ts';
import { createStage } from '../../shared/stage.ts';
import { zipDotLottie } from '../../shared/zip.ts';
import { themeScene } from './scene.ts';

const theme = (tint: string, rim: string) => ({ rules: [{ id: 'tint', type: 'Color', value: rgb(tint) }, { id: 'rim', type: 'Color', value: rgb(rim) }] });
const themes = { ember: theme('#ff5d2a', '#ffd166'), glacier: theme('#98c1d9', '#e0fbfc'), moss: theme('#76c893', '#d9ed92') };
const machine = {
  initial: 'show',
  inputs: [{ type: 'String', name: 'name', value: 'moss' }],
  interactions: [
    { type: 'Click', layerName: 'left', actions: [{ type: 'SetTheme', value: 'ember' }] },
    // A `$` value reads the String input of that name.
    { type: 'Click', layerName: 'middle', actions: [{ type: 'SetString', inputName: 'name', value: 'moss' }, { type: 'SetTheme', value: '$name' }] },
    { type: 'Click', layerName: 'right', actions: [{ type: 'SetTheme', value: 'glacier' }] },
  ],
  states: [{ name: 'show', type: 'PlaybackState', animation: 'lab', autoplay: true, loop: true, transitions: [] }],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Click the left square (ember), the middle one (moss, through $name) or the right one (glacier).' });
  const data = zipDotLottie({
    'manifest.json': { version: '2', animations: [{ id: 'lab', themes: Object.keys(themes) }], themes: Object.keys(themes).map((id) => ({ id })), stateMachines: [{ id: 'themer' }] },
    'a/lab.json': themeScene(),
    ...Object.fromEntries(Object.entries(themes).map(([id, t]) => [`t/${id}.json`, t])),
    's/themer.json': machine,
  });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, autoplay: true, loop: true }));
  const label = caption(stage, 'no theme yet');
  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoad('themer');
    dotLottie.stateMachineStart();
  });
  // SetTheme runs inside the player, so the page sees the result on activeThemeId.
  stage.every(200, () => { label.textContent = `activeThemeId: ${dotLottie.activeThemeId ?? 'none'}`; });
  codeBlock(stage, JSON.stringify(machine.interactions, null, 1));

  if (stage.preview) {
    const ghost = stage.ghost(dotLottie);
    const spots = [[0.18, 0.5], [0.5, 0.5], [0.82, 0.5]] as const;
    let n = 0;
    stage.repeat(async () => {
      await ghost.click(spots[n++ % 3]!, 650);
    }, 1200);
  }
  return stage.dispose;
};

export default mount;
