// @vitest-environment happy-dom
// Tests for boundControls: the bar and signal are filled in, and a card gets nulls
import { describe, expect, it, vi } from 'vitest';
import { boundControls } from './bound-controls.ts';

function buildAll(c: ReturnType<typeof boundControls>, on: () => void) {
  return [
    c.button('B', { onClick: on }),
    c.slider('S', { min: 0, max: 1, step: 0.5, value: 0, onInput: on }),
    c.toggle('T', { checked: false, onChange: on }),
    c.select('E', { options: [{ value: 1, label: 'one' }], onChange: on }),
    c.color('C', { value: '#ffffff', onInput: on }),
    c.text('X', { value: '', onChange: on }),
  ];
}

describe('boundControls', () => {
  it('adds every control to the bar under its label', () => {
    const bar = document.createElement('div');
    const built = buildAll(boundControls(bar, new AbortController().signal), () => {});
    expect(built.every((b) => b !== null)).toBe(true);
    const names = [...bar.children].map((c) => c.querySelector('.ctl-name')?.textContent ?? c.textContent);
    expect(names).toEqual(['B', 'S', 'T', 'E', 'C', 'X']);
  });

  it('stops calling handlers once the signal aborts', () => {
    const bar = document.createElement('div');
    const abort = new AbortController();
    const on = vi.fn();
    buildAll(boundControls(bar, abort.signal), on);
    const poke = (): void => {
      bar.querySelector('button')!.click();
      for (const i of bar.querySelectorAll('input, select')) {
        i.dispatchEvent(new Event('input'));
        i.dispatchEvent(new Event('change'));
      }
    };
    poke();
    expect(on).toHaveBeenCalledTimes(6);
    abort.abort();
    poke();
    expect(on).toHaveBeenCalledTimes(6);
  });

  it('returns null from every builder when there is no bar', () => {
    expect(buildAll(boundControls(null, new AbortController().signal), () => {})).toEqual(Array(6).fill(null));
  });
});
