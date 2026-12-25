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

/** Frames asked for and not yet run. The test runs them itself, so no paint finishes behind its back. */
let frames: Map<number, FrameRequestCallback>;
let lastFrame = 0;

/** Runs every waiting frame and returns what they threw; the frames they ask for wait for the next call. */
function runFrame(): string[] {
  const due = [...frames.values()];
  frames.clear();
  const errors: string[] = [];
  for (const frame of due) {
    try {
      frame(performance.now());
    } catch (err) {
      errors.push(String(err));
    }
  }
  return errors;
}

beforeEach(() => {
  const context: unknown = new Proxy(() => context, {
    get: (_, key) => (key === 'measureText' ? measureText : key === Symbol.toPrimitive ? () => 0 : context),
    set: () => true,
  });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
  frames = new Map();
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => {
    frames.set(++lastFrame, frame);
    return lastFrame as never;
  });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => void frames.delete(id as never));
});
afterEach(() => {
  // VChart keeps one frame loop per page: a frame left waiting would stop the next test's.
  while (frames.size) runFrame();
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

/** Mounts the progressive example's card and stops one slice into its paint. */
async function mountMidPaint() {
  // Imported here because VChart looks for a canvas context when it loads, to tell a browser from node.
  const { VChart } = await import('../packages/vchart/shared/chart.ts');
  const { default: mount } = await import('../packages/vchart/examples/progressive-bar-line/main.ts');
  const renderSync = vi.spyOn(VChart.prototype, 'renderSync');
  const el = document.createElement('div');
  document.body.append(el);
  const cleanup = (await mount(el, { preview: true, signal: new AbortController().signal } as MountContext)) as () => void;
  const vchart = renderSync.mock.contexts[0] as InstanceType<typeof VChart>;
  expect(runFrame()).toEqual([]);
  return { vchart, cleanup };
}

// The control for the test below: the same chart at the same moment, without shared/chart.ts's
// stopProgressive(). It fails if the paint is over by then, so that test would prove nothing, or if
// VChart cancels the slice itself, so stopProgressive() can go.
it("VChart's own release() mid progressive render leaves a slice that throws", async () => {
  const { vchart, cleanup } = await mountMidPaint();
  vchart.release();
  expect(runFrame()).toEqual([expect.stringContaining('getCompiler')]);
  cleanup();
});

it('releasing a chart mid progressive render stops the render', async () => {
  const { cleanup } = await mountMidPaint();
  cleanup();
  const errors: string[] = [];
  while (frames.size) errors.push(...runFrame());
  expect(errors).toEqual([]);
});
