// Fakes iframes in happy-dom: an element with a window of its own that loads only when a test says so
import { Window as FrameWindow } from 'happy-dom';
import { afterEach, beforeEach, vi } from 'vitest';

const frames: FrameWindow[] = [];

/** The window of the iframe created last. */
export const lastFrame = (): Window => frames.at(-1)! as unknown as Window;

/** An event of the iframe's realm, as its own code would dispatch. */
export const frameEvent = (win: Window, type: string): Event => new (win as unknown as { Event: typeof Event }).Event(type);

/** Fakes timers and iframes around each test of the calling file. */
export function useFakeFrames(): void {
  beforeEach(() => {
    vi.useFakeTimers();
    // happy-dom would try to load the iframe's page. A plain element with a window of its own stands
    // in for it: another realm's document, as in a browser, that never loads until the test says so.
    const create = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation(((tag: string) => {
      if (tag !== 'iframe') return create(tag);
      const win = new FrameWindow({ url: 'https://gallery.test/frame.html' });
      // Its own timers would be real ones; the faked ones let a test step through every() and count leaks.
      Object.assign(win, { setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval });
      frames.push(win);
      return Object.assign(create('div'), { contentWindow: win, contentDocument: win.document });
    }) as typeof document.createElement);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    document.body.replaceChildren();
    await Promise.all(frames.splice(0).map((win) => win.happyDOM.close()));
  });
}
