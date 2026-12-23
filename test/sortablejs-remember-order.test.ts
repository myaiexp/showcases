// @vitest-environment happy-dom
// Sortable's remember-order example survives refused storage: a throw in store.set would wedge every drag on the page
import Sortable from 'sortablejs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import mount from '../packages/sortablejs/examples/remember-order/main.ts';
import type { Cleanup } from '../src/types.ts';

vi.mock('../packages/sortablejs/examples/remember-order/style.css', () => ({}));

const KEY = 'showcases-sortablejs-remember-order:remember-order';

let el: HTMLElement;
let cleanup: Cleanup | undefined;

beforeEach(() => {
  localStorage.clear();
  el = document.createElement('div');
  document.body.append(el);
});

afterEach(() => {
  cleanup?.();
  cleanup = undefined;
  el.remove();
  vi.restoreAllMocks();
});

function open(): void {
  cleanup = mount(el, { preview: false, signal: new AbortController().signal }) as Cleanup;
}

/** Moves the last album to the top and saves, as the end of a drop does (Sortable._onDrop calls save()). */
function rank(): void {
  const list = el.querySelector('ol')!;
  list.prepend(list.lastElementChild!);
  Sortable.get(list)!.save();
}

function blockStorage(): void {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('blocked', 'SecurityError');
  });
}

const first = (): string => el.querySelector('.album')!.textContent!;
const note = (): string => el.querySelector('.note')!.textContent!;
const button = (label: string): HTMLButtonElement =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === label)!;

describe('Sortable remember-order example', () => {
  it('brings a saved order back on reload', () => {
    open();
    rank();
    button('Reload list').click();
    expect(first()).toBe('Golden Static');
    expect(note()).toBe('Reloaded: rebuilt from the saved order');
  });

  it('says so when the order could not be saved, instead of throwing out of the drop', () => {
    open();
    blockStorage();
    expect(rank).not.toThrow();
    expect(note()).toMatch(/^Could not save/);
  });

  it('does not claim a saved order on reload when none is stored', () => {
    open();
    button('Reload list').click();
    expect(first()).toBe('Blue Hour');
    expect(note()).toBe('Reloaded: no saved order, back to the original');
  });

  it('keeps a ranking the browser will not store on reload, and says why', () => {
    open();
    blockStorage();
    rank();
    button('Reload list').click();
    expect(first()).toBe('Golden Static');
    expect(note()).toMatch(/^Not reloaded.*could not be saved/);
  });

  it('retries a refused save on reload, and rebuilds once it is stored', () => {
    open();
    blockStorage();
    rank();
    vi.restoreAllMocks();
    button('Reload list').click();
    expect(first()).toBe('Golden Static');
    expect(note()).toBe('Reloaded: rebuilt from the saved order');
  });

  it('Reset still drops a ranking that was never stored', () => {
    open();
    blockStorage();
    rank();
    button('Reset').click();
    expect(first()).toBe('Blue Hour');
    button('Reload list').click();
    expect(note()).toBe('Reloaded: no saved order, back to the original');
  });

  it('opens when the browser blocks localStorage', () => {
    blockStorage();
    open();
    expect(el.querySelectorAll('.album')).toHaveLength(5);
    expect(note()).toBe('Drag to rank');
  });

  it('does not claim to have cleared an order it could not remove', () => {
    localStorage.setItem(KEY, 'Golden Static|Blue Hour|Paper Planes|Night Shift|Slow Rivers');
    open();
    expect(note()).toBe('Restored your saved order');
    blockStorage();
    button('Reset').click();
    expect(note()).toMatch(/^Could not clear/);
  });
});
