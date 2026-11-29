// Three layers, three layer-scoped PointerEnter interactions, one canvas-wide PointerExit
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, eventLog } from '../../shared/controls.ts';
import { zonesScene, ZONES } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

const machine = {
  initial: 'rest',
  inputs: [...ZONES.map((z) => ({ type: 'Event', name: `in-${z}` })), { type: 'Event', name: 'off' }],
  interactions: [
    ...ZONES.map((z) => ({ type: 'PointerEnter', layerName: z, actions: [{ type: 'Fire', inputName: `in-${z}` }] })),
    // No layerName: fires for the canvas as a whole.
    { type: 'PointerExit', actions: [{ type: 'Fire', inputName: 'off' }] },
  ],
  states: [
    { type: 'GlobalState', name: 'router', transitions: [
      ...ZONES.map((z) => ({ type: 'Transition', toState: z, guards: [{ type: 'Event', inputName: `in-${z}` }] })),
      { type: 'Transition', toState: 'rest', guards: [{ type: 'Event', inputName: 'off' }] },
    ] },
    ...['rest', ...ZONES].map((name) => ({ name, type: 'PlaybackState', animation: '', autoplay: true, loop: true, segment: name, transitions: [] })),
  ],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Hover each square: its marker plays. The gaps between them are not layers.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: zonesScene(), autoplay: false }));
  const label = caption(stage, 'rest');
  const log = eventLog(stage, 5);
  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoadData(JSON.stringify(machine));
    dotLottie.stateMachineStart();
  });
  dotLottie.addEventListener('stateMachineStateEntered', ({ state }) => {
    label.textContent = `state ${state}`;
    log?.(`entered ${state}`);
  });

  if (stage.preview) {
    const ghost = stage.ghost(dotLottie);
    const spots = [[0.18, 0.5], [0.5, 0.5], [0.82, 0.5], [0.34, 0.5]] as const;
    stage.repeat(async () => {
      for (const spot of spots) {
        await ghost.move(spot, 450);
        await stage.wait(500);
      }
      await ghost.leave(400);
    }, 600);
  }
  return stage.dispose;
};

export default mount;
