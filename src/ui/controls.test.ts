// @vitest-environment happy-dom
// Tests for the shared full-view control builders: DOM shape, handlers, set(), signal
import { describe, expect, it, vi } from 'vitest';
import { button, color, select, slider, text, toggle } from './controls.ts';

const bar = (): HTMLDivElement => document.body.appendChild(document.createElement('div'));
const shape = (el: Element): string[] => [...el.children].map((c) => c.tagName.toLowerCase() + (c.className ? `.${c.className}` : ''));
const fire = (el: Element, type: string): void => void el.dispatchEvent(new Event(type));

describe('slider', () => {
  it('renders label.ctl > span.ctl-name + range + output', () => {
    const s = slider(bar(), { label: 'Speed', min: 0, max: 1, step: 0.05, value: 0.25, onInput: () => {} });
    expect(s.wrap.className).toBe('ctl');
    expect(shape(s.wrap)).toEqual(['span.ctl-name', 'input', 'output']);
    expect(s.wrap.querySelector('span')!.textContent).toBe('Speed');
    expect([s.input.type, s.input.min, s.input.max, s.input.step, s.input.value]).toEqual(['range', '0', '1', '0.05', '0.25']);
    expect(s.wrap.querySelector('output')!.textContent).toBe('0.25');
  });

  it('formats from the step, at most 4 decimals, or with format', () => {
    const out = (o: Parameters<typeof slider>[1]) => slider(bar(), o).wrap.querySelector('output')!.textContent;
    expect(out({ label: 'n', min: 0, max: 9, step: 1, value: 3, onInput: () => {} })).toBe('3');
    expect(out({ label: 'n', min: 0, max: 1, step: 0.00001, value: 0.5, onInput: () => {} })).toBe('0.5000');
    expect(out({ label: 'n', min: 0, max: 9, step: 1, value: 3, format: (v) => `${v} px`, onInput: () => {} })).toBe('3 px');
  });

  it('input calls onInput with a number and updates the output; set() does not call it', () => {
    const onInput = vi.fn();
    const s = slider(bar(), { label: 'n', min: 0, max: 10, step: 1, value: 2, onInput });
    s.input.value = '7';
    fire(s.input, 'input');
    expect(onInput).toHaveBeenCalledWith(7);
    expect(s.wrap.querySelector('output')!.textContent).toBe('7');
    s.set(4);
    expect(s.input.value).toBe('4');
    expect(s.wrap.querySelector('output')!.textContent).toBe('4');
    expect(onInput).toHaveBeenCalledTimes(1);
  });
});

describe('toggle', () => {
  it('renders label.ctl > checkbox + span.ctl-name; change fires, set() does not', () => {
    const onChange = vi.fn();
    const t = toggle(bar(), { label: 'Labels', checked: true, onChange });
    expect(shape(t.wrap)).toEqual(['input', 'span.ctl-name']);
    expect(t.input.type).toBe('checkbox');
    expect(t.input.checked).toBe(true);
    t.input.checked = false;
    fire(t.input, 'change');
    expect(onChange).toHaveBeenCalledWith(false);
    t.set(true);
    expect(t.input.checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe('select', () => {
  const one = { n: 1 };
  const two = { n: 2 };
  const options = [
    { value: one, label: 'one' },
    { value: two, label: 'two' },
  ];

  it('renders label.ctl > span.ctl-name + select and keeps value identity', () => {
    const onChange = vi.fn();
    const s = select(bar(), { label: 'Pick', options, value: two, onChange });
    expect(shape(s.wrap)).toEqual(['span.ctl-name', 'select']);
    expect(s.input.selectedIndex).toBe(1);
    expect([...s.input.options].map((o) => o.textContent)).toEqual(['one', 'two']);
    s.input.selectedIndex = 0;
    fire(s.input, 'change');
    expect(onChange).toHaveBeenCalledWith(one);
    expect(onChange.mock.calls[0]![0]).toBe(one);
    s.set(two);
    expect(s.input.selectedIndex).toBe(1);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('selects the first option with no value or an unknown one', () => {
    expect(select(bar(), { label: 'a', options, onChange: () => {} }).input.selectedIndex).toBe(0);
    expect(select(bar(), { label: 'a', options, value: { n: 9 }, onChange: () => {} }).input.selectedIndex).toBe(0);
  });
});

describe('button', () => {
  it('is button.btn[type=button] and calls onClick', () => {
    const onClick = vi.fn();
    const b = button(bar(), { label: 'Reset', onClick, title: 'Start over' });
    expect([b.tagName, b.className, b.type, b.textContent, b.title]).toEqual(['BUTTON', 'btn', 'button', 'Reset', 'Start over']);
    b.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('color and text', () => {
  it('color renders span + input[type=color] and reports hex', () => {
    const onInput = vi.fn();
    const c = color(bar(), { label: 'Fill', value: '#336699', onInput });
    expect(shape(c.wrap)).toEqual(['span.ctl-name', 'input']);
    expect(c.input.type).toBe('color');
    expect(c.input.value).toBe('#336699');
    c.input.value = '#ff0000';
    fire(c.input, 'input');
    expect(onInput).toHaveBeenCalledWith('#ff0000');
  });

  it("text fires on 'input' by default, on Enter only with on: 'enter', on change with 'change'", () => {
    const a = vi.fn();
    const t = text(bar(), { label: 'Query', value: 'x', onChange: a, size: 12 });
    expect(shape(t.wrap)).toEqual(['span.ctl-name', 'input']);
    expect([t.input.type, t.input.value, t.input.size]).toEqual(['text', 'x', 12]);
    t.input.value = 'xy';
    fire(t.input, 'input');
    expect(a).toHaveBeenCalledWith('xy');

    const b = vi.fn();
    const e = text(bar(), { label: 'q', value: '', onChange: b, on: 'enter' });
    e.input.value = 'go';
    fire(e.input, 'input');
    e.input.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    expect(b).not.toHaveBeenCalled();
    e.input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(b).toHaveBeenCalledWith('go');

    const c = vi.fn();
    const ch = text(bar(), { label: 'q', value: '', onChange: c, on: 'change' });
    ch.input.value = 'z';
    fire(ch.input, 'input');
    expect(c).not.toHaveBeenCalled();
    fire(ch.input, 'change');
    expect(c).toHaveBeenCalledWith('z');
  });
});

describe('signal and ownerDocument', () => {
  it('an aborted signal stops every handler', () => {
    const ac = new AbortController();
    const fns = [vi.fn(), vi.fn(), vi.fn(), vi.fn()];
    const host = bar();
    const s = slider(host, { label: 's', min: 0, max: 1, step: 1, value: 0, onInput: fns[0]!, signal: ac.signal });
    const t = toggle(host, { label: 't', checked: false, onChange: fns[1]!, signal: ac.signal });
    const b = button(host, { label: 'b', onClick: fns[2]!, signal: ac.signal });
    const x = text(host, { label: 'x', value: '', onChange: fns[3]!, signal: ac.signal });
    ac.abort();
    fire(s.input, 'input');
    fire(t.input, 'change');
    b.click();
    fire(x.input, 'input');
    for (const fn of fns) expect(fn).not.toHaveBeenCalled();
  });

  it('builds with the bar’s own document', () => {
    const other = document.implementation.createHTMLDocument('frame');
    const host = other.body.appendChild(other.createElement('div'));
    const s = slider(host, { label: 's', min: 0, max: 1, step: 1, value: 0, onInput: () => {} });
    expect(s.wrap.ownerDocument).toBe(other);
    expect(s.input.ownerDocument).toBe(other);
    expect(button(host, { label: 'b', onClick: () => {} }).ownerDocument).toBe(other);
  });
});
