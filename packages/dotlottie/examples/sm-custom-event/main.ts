// The machine emits "picked:<zone>" strings; the page turns them into a coloured swatch and a log
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, eventLog } from '../../shared/controls.ts';
import { zonesScene, ZONES } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

const COLOURS: Record<string, string> = { left: '#4f6df5', middle: '#ffb703', right: '#ef476f' };
const machine = {
  initial: 'rest',
  interactions: ZONES.map((z) => ({ type: 'Click', layerName: z, actions: [{ type: 'FireCustomEvent', value: `picked:${z}` }] })),
  states: [{ name: 'rest', type: 'PlaybackState', animation: '', autoplay: true, loop: true, segment: 'rest', transitions: [] }],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Click a square: the machine only fires a string, the page reacts to it.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: zonesScene(), autoplay: false }));
  const label = caption(stage, 'waiting for a custom event');
  const log = eventLog(stage, 5);
  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoadData(JSON.stringify(machine));
    dotLottie.stateMachineStart();
  });
  dotLottie.addEventListener('stateMachineCustomEvent', ({ eventName }) => {
    const zone = eventName.split(':')[1]!;
    stage.frame.style.boxShadow = `inset 0 0 0 4px ${COLOURS[zone]}`;
    label.textContent = `custom event '${eventName}'`;
    log?.(`stateMachineCustomEvent → ${eventName}`);
  });

  if (stage.preview) {
    const ghost = stage.ghost(dotLottie);
    let n = 0;
    stage.repeat(async () => {
      await ghost.click([[0.18, 0.5], [0.82, 0.5], [0.5, 0.5]][n++ % 3] as [number, number], 550);
    }, 900);
  }
  return stage.dispose;
};

export default mount;
