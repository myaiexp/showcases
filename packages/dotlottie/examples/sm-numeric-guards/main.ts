// A machine generated from the chosen conditionType; compareTo is a literal or the `$limit` input
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, checkbox, codeBlock, select, slider } from '../../shared/controls.ts';
import { statesScene } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

type Cond = 'Equal' | 'NotEqual' | 'GreaterThan' | 'GreaterThanOrEqual' | 'LessThan' | 'LessThanOrEqual';
const OPPOSITE: Record<Cond, Cond> = {
  Equal: 'NotEqual', NotEqual: 'Equal', GreaterThan: 'LessThanOrEqual', LessThanOrEqual: 'GreaterThan',
  GreaterThanOrEqual: 'LessThan', LessThan: 'GreaterThanOrEqual',
};
const play = (name: string, segment: string, transitions: unknown[]) => ({ name, type: 'PlaybackState', animation: '', autoplay: true, loop: true, segment, transitions });

function build(cond: Cond, compareTo: number | string) {
  const guard = (conditionType: Cond) => [{ type: 'Numeric', inputName: 'score', conditionType, compareTo }];
  return {
    initial: 'below',
    inputs: [{ type: 'Numeric', name: 'score', value: 0 }, { type: 'Numeric', name: 'limit', value: 5 }],
    states: [
      play('below', 'idle', [{ type: 'Transition', toState: 'passed', guards: guard(cond) }]),
      play('passed', 'done', [{ type: 'Transition', toState: 'below', guards: guard(OPPOSITE[cond]) }]),
    ],
  };
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Blue while the guard fails, green while it passes. The reverse transition uses the opposite condition.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: statesScene(), autoplay: false }));
  const label = caption(stage, 'score 0');
  const code = codeBlock(stage, '');

  const s = { cond: 'GreaterThanOrEqual' as Cond, byInput: true, score: 0, limit: 5 };
  const text = (): string => `score ${s.score} ${s.cond} ${s.byInput ? `$limit (${s.limit})` : 5}`;
  const load = (): void => {
    const machine = build(s.cond, s.byInput ? '$limit' : 5);
    dotLottie.stateMachineStop();
    dotLottie.stateMachineLoadData(JSON.stringify(machine));
    dotLottie.stateMachineStart();
    dotLottie.stateMachineSetNumericInput('score', s.score);
    dotLottie.stateMachineSetNumericInput('limit', s.limit);
    label.textContent = text();
    if (code) code.textContent = JSON.stringify(machine.states[0]!.transitions, null, 1);
  };
  const names: Cond[] = ['Equal', 'NotEqual', 'GreaterThan', 'GreaterThanOrEqual', 'LessThan', 'LessThanOrEqual'];
  select(stage, 'conditionType', names, (v) => { s.cond = v; load(); }, s.cond);
  checkbox(stage, 'compareTo "$limit" (else 5)', s.byInput, (v) => { s.byInput = v; load(); });
  slider(stage, 'score', 0, 10, 1, 0, (v) => { s.score = v; dotLottie.stateMachineSetNumericInput('score', v); label.textContent = text(); });
  slider(stage, 'limit', 0, 10, 1, 5, (v) => { s.limit = v; dotLottie.stateMachineSetNumericInput('limit', v); label.textContent = text(); });

  dotLottie.addEventListener('load', () => {
    load();
    if (!stage.preview) return;
    // Card: sweep the score up and down, and move the threshold halfway through.
    let t = 0;
    stage.every(500, () => {
      t++;
      s.score = Math.round(5 + 5 * Math.sin(t * 0.55));
      if (t % 14 === 0) { s.limit = s.limit === 5 ? 7 : 5; dotLottie.stateMachineSetNumericInput('limit', s.limit); }
      dotLottie.stateMachineSetNumericInput('score', s.score);
      label.textContent = text();
    });
  });
  return stage.dispose;
};

export default mount;
