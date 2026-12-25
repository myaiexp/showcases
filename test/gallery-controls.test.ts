// @vitest-environment happy-dom
// anime.js, Sigma, ECharts and VChart controls: built by the shared core, with no per-example copies
import { globSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import * as animejs from '../packages/animejs/shared/controls.ts';
import * as echarts from '../packages/echarts/shared/controls.ts';
import * as sigma from '../packages/sigma/shared/controls.ts';
import * as vchart from '../packages/vchart/shared/controls.ts';

const root = (): HTMLElement => document.body.appendChild(document.createElement('div'));
const fire = (el: Element, type: string): void => void el.dispatchEvent(new Event(type));
/** The core's one DOM shape: label.ctl > span.ctl-name + input (+ output). */
const isCore = (input: Element): boolean =>
  input.parentElement!.matches('label.ctl') && input.parentElement!.querySelector('span.ctl-name') !== null;

describe.each([
  ['echarts', echarts],
  ['vchart', vchart],
])('%s controls', (_, ui) => {
  it('builds the core shape', () => {
    const bar = ui.controlBar(root());
    expect(ui.button(bar, 'Go', () => {}).className).toBe('btn');
    expect(isCore(ui.select(bar, 'mode', ['a', 'b'], () => {}))).toBe(true);
    const range = ui.slider(bar, 'gap', [0, 1, 0.1], 0.5, () => {});
    expect(isCore(range)).toBe(true);
    expect(range.parentElement!.querySelector('output')!.textContent).toBe('0.5');
  });

  it('keeps the option text as the select value, which examples read and assign', () => {
    const onChange = vi.fn();
    const sel = ui.select(ui.controlBar(root()), 'mode', ['one', 'two', '0'], onChange);
    expect(sel.value).toBe('one');
    sel.value = 'two';
    expect(sel.selectedIndex).toBe(1);
    expect(onChange).not.toHaveBeenCalled();
    fire(sel, 'change');
    expect(onChange).toHaveBeenCalledWith('two');
    sel.value = '0';
    expect(sel.selectedIndex).toBe(2);
  });
});

describe('animejs controls', () => {
  it('builds the core shape and marks the active button', () => {
    const row = animejs.controlRow(root());
    const onInput = vi.fn();
    const range = animejs.slider(row, 'delay', { min: 0, max: 10, step: 1, value: 2 }, onInput);
    expect(isCore(range)).toBe(true);
    range.value = '7';
    fire(range, 'input');
    expect(onInput).toHaveBeenCalledWith(7);
    const buttons = ['a', 'b'].map((t) => animejs.button(row, t, () => {}));
    animejs.setActive(buttons, 1);
    expect(buttons.map((b) => b.className)).toEqual(['btn', 'btn btn-primary']);
    expect(animejs.button(row, 'c', () => {}, true).className).toBe('btn btn-primary');
  });
});

describe('sigma controls', () => {
  it('builds the core shape', () => {
    const row = sigma.controlRow(root());
    const onChange = vi.fn();
    const sel = sigma.select(row, 'mode', ['a', 'b'], 'b', onChange);
    expect(sel.selectedIndex).toBe(1);
    sel.selectedIndex = 0;
    fire(sel, 'change');
    expect(onChange).toHaveBeenCalledWith('a');
    const inputs = [
      sel,
      sigma.slider(row, 'n', [0, 4, 1], 2, () => {}),
      sigma.checkbox(row, 'on', true, () => {}),
      sigma.color(row, 'fill', '#333333', () => {}),
    ];
    expect(inputs.every(isCore)).toBe(true);
  });

  it('picker marks the selected button', () => {
    const onPick = vi.fn();
    const picker = sigma.makePicker(['a', 'b'], onPick);
    const buttons = [...picker.root.querySelectorAll('button')];
    buttons[1]!.click();
    expect(onPick).toHaveBeenCalledWith(1);
    picker.select(1);
    expect(buttons.map((b) => b.classList.contains('btn-primary'))).toEqual([false, true]);
  });
});

// A helper two examples both need belongs in the package's shared/ (docs/pattern.md).
it.each(['animejs', 'sigma', 'echarts', 'vchart'])('%s has no source file copied between examples', (pkg) => {
  const examples = join(import.meta.dirname, '../packages', pkg, 'examples');
  const seen = new Map<string, string>();
  const copies: string[] = [];
  for (const path of readdirSync(examples, { recursive: true, encoding: 'utf8' })) {
    if (!path.endsWith('.ts')) continue;
    const text = readFileSync(join(examples, path), 'utf8');
    const first = seen.get(text);
    if (first) copies.push(`${path} = ${first}`);
    else seen.set(text, path);
  }
  expect(copies).toEqual([]);
});

/** A control made by hand misses every change to src/ui/controls.ts. These are what their example animates, or a showcase's own look. */
const HAND_MADE = [
  'animejs/animation-property-kinds/main.ts',
  'animejs/emblem-morph/controls.ts',
  'animejs/layout-modal-dialog/main.ts',
  'animejs/line-landscape/controls.ts',
  'animejs/pointer-rope/scene.ts',
  'animejs/scroll-story/story.ts',
  'animejs/three-choreography/main.ts',
];

it('anime.js and Sigma examples make no controls of their own', () => {
  const packages = join(import.meta.dirname, '../packages');
  const own = globSync('{animejs,sigma}/examples/*/*.ts', { cwd: packages })
    .filter((f) => /createElement\('(button|select)'\)|type = '(range|checkbox)'/.test(readFileSync(join(packages, f), 'utf8')))
    .map((f) => f.replace('/examples/', '/'));
  expect(own.sort()).toEqual(HAND_MADE);
});
