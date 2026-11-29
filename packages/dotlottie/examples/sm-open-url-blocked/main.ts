// OpenUrl actions under a policy that allows nothing, and under one that allows another host only
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, codeBlock, readout, select } from '../../shared/controls.ts';
import { statesScene } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

// Reserved .example hosts: even an allowed OpenUrl could never reach a real site.
const open = (url: string) => [{ type: 'OpenUrl', url, target: '_blank' }];
const machine = {
  initial: 'idle',
  interactions: [
    { type: 'Click', actions: open('https://docs.example/page') },
    { type: 'PointerDown', actions: open('https://allowed.example/page') },
  ],
  states: [{ name: 'idle', type: 'PlaybackState', animation: '', autoplay: true, loop: true, segment: 'idle', transitions: [] }],
};
const POLICIES = {
  'whitelist: [] (block all)': { whitelist: [] as string[] },
  'whitelist: another host': { whitelist: ['https://nowhere.example/*'] },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Safe by construction: every policy here blocks both URLs, so no window can open. The counter stays at 0.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: statesScene(), autoplay: false }));
  const label = caption(stage, 'policy: block all');
  const out = readout(stage);
  let messages = 0;
  let policy: keyof typeof POLICIES = 'whitelist: [] (block all)';
  const report = (what: string): void => {
    label.textContent = `${what} · messages ${messages}`;
    if (out) out.textContent = `${what}\nstateMachineInternalMessage events seen: ${messages} (an allowed OpenUrl would arrive as one)`;
  };

  dotLottie.addEventListener('load', () => {
    // Set the policy before starting the machine.
    dotLottie.stateMachineSetConfig({ openUrlPolicy: POLICIES[policy] });
    dotLottie.stateMachineLoadData(JSON.stringify(machine));
    dotLottie.stateMachineStart();
    report(`policy ${JSON.stringify(POLICIES[policy])}`);
  });
  dotLottie.addEventListener('stateMachineInternalMessage', () => { messages++; });
  select(stage, 'policy', Object.keys(POLICIES) as (keyof typeof POLICIES)[], (v) => {
    policy = v;
    dotLottie.stateMachineSetConfig({ openUrlPolicy: POLICIES[v] });
    report(`policy ${JSON.stringify(POLICIES[v])}`);
  });
  button(stage, 'Click → OpenUrl docs.example', () => { dotLottie.stateMachinePostClickEvent(10, 10); stage.after(100, () => report('Click posted')); });
  button(stage, 'PointerDown → OpenUrl allowed.example', () => { dotLottie.stateMachinePostPointerDownEvent(10, 10); stage.after(100, () => report('PointerDown posted')); });
  codeBlock(stage, JSON.stringify(machine.interactions, null, 1));

  if (stage.preview) {
    dotLottie.addEventListener('load', () => stage.repeat(async () => {
      dotLottie.stateMachinePostClickEvent(10, 10);
      label.textContent = 'OpenUrl blocked: no window';
      await stage.wait(1200);
      dotLottie.stateMachinePostPointerDownEvent(10, 10);
      label.textContent = `messages seen: ${messages}`;
      await stage.wait(1200);
    }, 0));
  }
  return stage.dispose;
};

export default mount;
