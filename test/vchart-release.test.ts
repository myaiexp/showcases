// @vitest-environment happy-dom
// A chart released while VChart still paints a large series in slices must not paint the next one
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { MountContext } from '../src/types.ts';

/** Text sizes VChart can lay out with; every other call on the context draws nothing. */
const measureText = (text: string) => ({
  width: text.length * 6,
  actualBoundingBoxAscent: 8,
  actualBoundingBoxDescent: 2,
  fontBoundingBoxAscent: 8,
  fontBoundingBoxDescent: 2,
});

const errors: string[] = [];
const collect = (err: unknown): void => void errors.push(String(err));

beforeEach(() => {
  const context: unknown = new Proxy(() => context, {
    get: (_, key) => (key === 'measureText' ? measureText : key === Symbol.toPrimitive ? () => 0 : context),
    set: () => true,
  });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
  errors.length = 0;
  // The slice runs in an animation frame, so its error reaches nobody else.
  process.on('uncaughtException', collect);
});
afterEach(() => {
  process.off('uncaughtException', collect);
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

it('releasing a chart mid progressive render stops the render', async () => {
  // Imported here because VChart looks for a canvas context when it loads, to tell a browser from node.
  const { default: mount } = await import('../packages/vchart/examples/progressive-bar-line/main.ts');
  const el = document.createElement('div');
  document.body.append(el);
  const cleanup = (await mount(el, { preview: true, signal: new AbortController().signal } as MountContext)) as () => void;
  await new Promise((resolve) => setTimeout(resolve, 40));
  cleanup();
  await new Promise((resolve) => setTimeout(resolve, 200));
  expect(errors).toEqual([]);
});
