// A .lottie assembled in the page: two animations, two themes and a state machine, zipped
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import { zipDotLottie } from '../../shared/zip.ts';
import { day, night } from './scenes.ts';

// manifest.json lists what the archive holds; each id names a file in a/, t/ or s/.
const manifest = {
  version: '2',
  generator: 'showcases',
  animations: [{ id: 'day' }, { id: 'night' }],
  themes: [{ id: 'dawn' }, { id: 'dusk' }],
  stateMachines: [{ id: 'switch' }],
};

// Theme rules target the `sky` slot that both animations expose.
const dawn = { rules: [{ id: 'sky', type: 'Color', animations: ['day'], value: [1, 0.72, 0.6] }] };
const dusk = { rules: [{ id: 'sky', type: 'Color', animations: ['night'], value: [0.27, 0.12, 0.38] }] };

// Click flips `isNight`; each state plays its own animation and applies a theme on entry.
const machine = {
  initial: 'day',
  states: [
    {
      name: 'day', type: 'PlaybackState', animation: 'day', autoplay: true, loop: true,
      entryActions: [{ type: 'SetTheme', value: 'dawn' }],
      transitions: [{ type: 'Transition', toState: 'night', guards: [{ type: 'Boolean', inputName: 'isNight', conditionType: 'Equal', compareTo: true }] }],
    },
    {
      name: 'night', type: 'PlaybackState', animation: 'night', autoplay: true, loop: true,
      entryActions: [{ type: 'SetTheme', value: 'dusk' }],
      transitions: [{ type: 'Transition', toState: 'day', guards: [{ type: 'Boolean', inputName: 'isNight', conditionType: 'Equal', compareTo: false }] }],
    },
  ],
  interactions: [{ type: 'Click', actions: [{ type: 'Toggle', inputName: 'isNight' }] }],
  inputs: [{ type: 'Boolean', name: 'isNight', value: false }],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, hint: 'Click the scene. Nothing here was downloaded: the archive below was zipped a moment ago.' });

  const file = zipDotLottie({
    'manifest.json': manifest,
    'a/day.json': day(),
    'a/night.json': night(),
    't/dawn.json': dawn,
    't/dusk.json': dusk,
    's/switch.json': machine,
  });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: file }));
  const label = caption(stage);

  dotLottie.addEventListener('load', () => {
    if (!dotLottie.isStateMachineRunning && dotLottie.stateMachineLoad('switch')) dotLottie.stateMachineStart();
  });
  dotLottie.addEventListener('stateMachineStateEntered', ({ state }) => {
    label.textContent = `state ${state} · animation ${dotLottie.activeAnimationId} · theme ${dotLottie.activeThemeId}`;
  });
  codeBlock(stage, `${file.byteLength} bytes\n\nmanifest.json ${JSON.stringify(manifest, null, 1)}\n\ns/switch.json ${JSON.stringify(machine, null, 1)}`);

  if (stage.preview) {
    const ghost = stage.ghost(dotLottie);
    stage.repeat(async () => {
      await stage.wait(1800);
      await ghost.click([0.5, 0.5], 500);
    }, 200);
  }
  return stage.dispose;
};

export default mount;
