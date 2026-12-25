// @vitest-environment happy-dom
// Tests the A-Frame gallery's card drivers: a card's timer and the full view's controls over one list
import { describe, expect, it } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import { cycleValues, flip, runSteps, type Step } from '../packages/aframe/shared/steps.ts';

/** A stage with only what the drivers use. every() counts from 1, as the host's does. */
function fakeStage(preview: boolean) {
  const timers: { ms: number; tick: () => void }[] = [];
  const bar = preview ? null : document.createElement('div');
  const stage = {
    preview,
    bar,
    every(ms: number, fn: (i: number) => void) {
      let i = 0;
      timers.push({ ms, tick: () => fn(++i) });
    },
  } as unknown as Stage;
  const buttons = () => [...(bar?.querySelectorAll('button') ?? [])];
  return { stage, timers, buttons };
}

function recorded() {
  const calls: string[] = [];
  const steps: Step[] = [
    ['first', () => void calls.push('run 1')],
    ['second', () => void calls.push('run 2'), 'short'],
  ];
  return { calls, steps };
}

describe('runSteps in a card', () => {
  it('runs the steps in order on one timer, from the first, and starts over after the last', () => {
    const { stage, timers } = fakeStage(true);
    const { calls, steps } = recorded();
    runSteps(stage, steps, { ms: 1200 });
    expect(timers.map((t) => t.ms)).toEqual([1200]);
    expect(calls).toEqual([]);
    for (let n = 0; n < 3; n++) timers[0]!.tick();
    expect(calls).toEqual(['run 1', 'run 2', 'run 1']);
  });

  it('reports the full label before and after the step runs', () => {
    const { stage, timers } = fakeStage(true);
    const { calls, steps } = recorded();
    runSteps(stage, steps, { ms: 1, before: (l) => calls.push(`before ${l}`), after: (l) => calls.push(`after ${l}`) });
    timers[0]!.tick();
    timers[0]!.tick();
    expect(calls).toEqual(['before first', 'run 1', 'after first', 'before second', 'run 2', 'after second']);
  });
});

describe('runSteps in the full view', () => {
  it('has a button per step, named by its short label when it has one, and no timer', () => {
    const { stage, timers, buttons } = fakeStage(false);
    const { calls, steps } = recorded();
    runSteps(stage, steps, { ms: 1, after: (l) => calls.push(`after ${l}`) });
    expect(timers).toEqual([]);
    expect(buttons().map((b) => b.textContent)).toEqual(['first', 'short']);
    buttons()[1]!.click();
    buttons()[1]!.click();
    buttons()[0]!.click();
    expect(calls).toEqual(['run 2', 'after second', 'run 2', 'after second', 'run 1', 'after first']);
  });

  it('has one button that walks the steps when next names it', () => {
    const { stage, buttons } = fakeStage(false);
    const { calls, steps } = recorded();
    runSteps(stage, steps, { ms: 1, next: 'Next call' });
    expect(buttons().map((b) => b.textContent)).toEqual(['Next call']);
    for (let n = 0; n < 3; n++) buttons()[0]!.click();
    expect(calls).toEqual(['run 1', 'run 2', 'run 1']);
  });
});

describe('cycleValues', () => {
  const values = ['a', 'b', 'c'] as const;

  it('shows the second value on a card\'s first beat, since the first is already up, and starts over after the last', () => {
    const { stage, timers } = fakeStage(true);
    const shown: string[] = [];
    cycleValues(stage, 'value', values, (v) => shown.push(v), { ms: 1500 });
    expect(timers.map((t) => t.ms)).toEqual([1500]);
    expect(shown).toEqual([]);
    for (let n = 0; n < 4; n++) timers[0]!.tick();
    expect(shown).toEqual(['b', 'c', 'a', 'b']);
  });

  it('has a select of the values in the full view, on the first, and no timer', () => {
    const { stage, timers } = fakeStage(false);
    const shown: string[] = [];
    cycleValues(stage, 'value', values, (v) => shown.push(v), { ms: 1500 });
    expect(timers).toEqual([]);
    const select = stage.bar!.querySelector('select')!;
    expect([...select.options].map((o) => o.textContent)).toEqual(['a', 'b', 'c']);
    expect(select.selectedIndex).toBe(0);
    expect(shown).toEqual([]);
    select.selectedIndex = 2;
    select.dispatchEvent(new Event('change'));
    expect(shown).toEqual(['c']);
  });
});

describe.each([false, true])('flip from %s', (initial) => {
  it('changes the state on a card\'s first beat, since the initial one is already up, and changes it back on the next', () => {
    const { stage, timers } = fakeStage(true);
    const shown: boolean[] = [];
    flip(stage, 'on', initial, (v) => shown.push(v), { ms: 1800 });
    expect(timers.map((t) => t.ms)).toEqual([1800]);
    expect(shown).toEqual([]);
    for (let n = 0; n < 3; n++) timers[0]!.tick();
    expect(shown).toEqual([!initial, initial, !initial]);
  });

  it('has a checkbox in the full view, in the initial state, and no timer', () => {
    const { stage, timers } = fakeStage(false);
    const shown: boolean[] = [];
    flip(stage, 'on', initial, (v) => shown.push(v), { ms: 1800 });
    expect(timers).toEqual([]);
    document.body.replaceChildren(stage.bar!); // a checkbox reports a click only while it is in the document
    const box = stage.bar!.querySelector('input')!;
    expect(box.checked).toBe(initial);
    expect(shown).toEqual([]);
    box.click();
    box.click();
    expect(shown).toEqual([!initial, initial]);
  });
});
