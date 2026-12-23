// @vitest-environment happy-dom
// Quickdraw's save example says when a save failed, and still opens over an unreadable or blocked store
import type { QuickdrawInstance } from '@quickdrawjs/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import mount from '../packages/quickdraw/examples/save-to-local-storage/main.ts';
import type { Cleanup } from '../src/types.ts';

const KEY = 'showcases-quickdraw-doc';
const EMPTY = JSON.stringify({ document: { store: {} } });

/** The boards the example built, newest last. happy-dom has no 2D canvas, so only the store is real. */
const boards = vi.hoisted((): QuickdrawInstance[] => []);
/** The scripted take's drag: never ends by default, so the take stops there and tests edit the store themselves. */
const ghost = vi.hoisted(() => ({ drag: (): Promise<void> => new Promise(() => {}) }));

vi.mock('@quickdrawjs/core/quickdraw.css', () => ({}));
vi.mock('@quickdrawjs/core', async (importActual) => {
  const { Store } = await importActual<{ Store: new () => { all(): { props: { w: number } }[] } }>();
  return {
    createQuickdraw: () => {
      /** Reads every shape's geometry, as the real one does. */
      const fit = (from: InstanceType<typeof Store>): void => from.all().forEach((r) => r.props.w);
      const store = new Store();
      const editor = { store, setCamera() {}, setTool() {}, fitContent: () => fit(store), viewSize: () => ({ w: 640, h: 360 }) };
      const board = { editor, destroy() {} } as unknown as QuickdrawInstance;
      boards.push(board);
      return board;
    },
  };
});
// The real ghost draws through pointer events, which need the real editor.
vi.mock('../packages/quickdraw/shared/ghost.ts', () => ({ createGhost: () => ({ drag: () => ghost.drag(), hide() {} }) }));

let el: HTMLElement;
let cleanup: Cleanup | undefined;

beforeEach(() => {
  vi.useFakeTimers();
  boards.length = 0;
  localStorage.clear();
  el = document.createElement('div');
});

afterEach(() => {
  cleanup?.();
  cleanup = undefined;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function open(): void {
  cleanup = mount(el, { preview: false, signal: new AbortController().signal }) as Cleanup;
}

/** One edit on the live board, still inside the save debounce. */
function put(id: string): void {
  boards.at(-1)!.editor.store.put({ id, typeName: 'shape', type: 'geo', props: { w: 10 } } as never);
}

/** One edit on the live board, then past the save debounce. */
function edit(id: string): void {
  put(id);
  vi.advanceTimersByTime(500);
}

const panel = (): string => el.querySelector('pre')!.textContent!;
const button = (label: string): HTMLButtonElement | undefined =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === label);

/** A localStorage whose writes are refused, as a full one refuses them. */
function fullStorage(stored: string): void {
  vi.stubGlobal('localStorage', {
    getItem: () => stored,
    setItem: () => {
      throw new DOMException('full', 'QuotaExceededError');
    },
    removeItem() {},
  });
}

describe('Quickdraw save example', () => {
  it('counts a save that was stored', () => {
    localStorage.setItem(KEY, EMPTY);
    open();
    edit('shape:a');
    expect(panel()).toMatch(/saves +1\nlast event +saved 1 records/);
    expect(Object.keys(JSON.parse(localStorage.getItem(KEY)!).document.store)).toEqual(['shape:a']);
  });

  it('says a refused save was not stored, and does not count it', () => {
    fullStorage(EMPTY);
    open();
    edit('shape:a');
    expect(panel()).toMatch(/saves +0\nlast event +could not save/);
  });

  it.each([
    ['broken JSON', '{"document":'],
    ['JSON that is not a snapshot', '{}'],
    ['JSON null', 'null'],
    ['a snapshot with a malformed shape', '{"document":{"store":{"shape:a":{"id":"shape:a","type":"geo"}}}}'],
  ])('opens over a stored copy that is %s, and Forget removes it', (_what, raw) => {
    localStorage.setItem(KEY, raw);
    open();
    expect(panel()).toMatch(/last event +stored copy was unreadable/);
    expect(boards.at(-1)!.editor.store.size).toBe(0);

    button('Forget')!.click();
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(panel()).toMatch(/stored +nothing/);
  });

  it('opens when the browser blocks localStorage, and says saves fail', () => {
    // Blocked storage throws on the property itself, before any getItem.
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    open();
    edit('shape:a');
    expect(panel()).toMatch(/saves +0\nlast event +could not save/);
  });

  it('does not claim to have removed a copy it could not remove', () => {
    localStorage.setItem(KEY, EMPTY);
    open();
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    button('Forget')!.click();
    expect(panel()).toMatch(/last event +could not remove/);
  });

  it('Reload board rebuilds from the stored copy, flushing a pending save first', () => {
    localStorage.setItem(KEY, EMPTY);
    open();
    put('shape:a');
    button('Reload board')!.click();
    expect(boards).toHaveLength(2);
    expect(boards.at(-1)!.editor.store.size).toBe(1);
    expect(panel()).toMatch(/saves +1\nlast event +restored 1 records/);
  });

  it.each([
    ['after the save was refused', edit],
    ['inside the debounce', put],
  ])('Reload board keeps a drawing the browser will not store, and says why (%s)', (_when, draw) => {
    fullStorage(EMPTY);
    open();
    draw('shape:a');
    button('Reload board')!.click();
    expect(boards).toHaveLength(1);
    expect(boards[0]!.editor.store.size).toBe(1);
    expect(panel()).toMatch(/last event +not reloaded.*could not be saved/);
  });

  it('Reload board retries a refused save, and rebuilds once it is stored', () => {
    localStorage.setItem(KEY, EMPTY);
    open();
    const blocked = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    edit('shape:a');
    blocked.mockRestore();
    button('Reload board')!.click();
    expect(boards).toHaveLength(2);
    expect(boards.at(-1)!.editor.store.size).toBe(1);
  });

  it('Reload board after Forget opens an empty board, even with a save pending', () => {
    localStorage.setItem(KEY, EMPTY);
    open();
    put('shape:a');
    button('Forget')!.click();
    button('Reload board')!.click();
    expect(boards).toHaveLength(2);
    expect(boards.at(-1)!.editor.store.size).toBe(0);
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it("the scripted take's reload keeps the board too when nothing was stored", async () => {
    fullStorage('');
    const drag = vi.spyOn(ghost, 'drag').mockImplementation(async () => put('shape:a'));
    open();
    await vi.advanceTimersByTimeAsync(3000);
    expect(drag).toHaveBeenCalledTimes(2);
    expect(boards).toHaveLength(1);
    expect(boards[0]!.editor.store.size).toBe(1);
    expect(panel()).toMatch(/last event +not reloaded/);
  });
});
