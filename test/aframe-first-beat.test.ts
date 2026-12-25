// @vitest-environment happy-dom
// A-Frame cards that index their own timer: the first beat shows something the scene did not start with
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cardStage, loadExample } from './aframe-card-stage.ts';
import { fakeEntities } from './aframe-fake-entity.ts';

let calls: string[] = [];
let restore = (): void => {};
let dispose = (): void => {};
beforeEach(() => {
  vi.useFakeTimers();
  // happy-dom has no canvas: this 2D context takes every call and draws nothing, for photos painted in code.
  const context: unknown = new Proxy(() => context, { get: () => context, set: () => true });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
  calls = [];
  restore = fakeEntities((call) => calls.push(call));
});
afterEach(() => {
  dispose();
  dispose = () => {};
  restore();
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.replaceChildren();
  delete window.__aframeHost;
});

/** Attaches the example's markup; run() then starts its card. */
async function attached(slug: string) {
  const example = await loadExample(slug);
  document.body.innerHTML = typeof example.scene === 'string' ? example.scene : example.scene({ preview: true });
  const card = cardStage(document.querySelector('a-scene') as HTMLElement);
  dispose = card.dispose;
  return { tick: card.tick, run: () => example.run!(card.stage) };
}

/** One property of a component's data, as text: markup holds '2' where setAttribute gave 2. */
const property = (selector: string, component: string, name: string): string =>
  String((document.querySelector(selector)!.getAttribute(component) as unknown as Record<string, unknown>)[name]);

it.each([
  ['g360-layout-line', '#links', 'layout', 'margin', ['1.5', '2.3', '1.5']],
  ['js-attribute-selector-caveats', '#e', 'material', 'color', ['red', 'blue', 'green', 'red']],
  ['scene-components-fog-stats', 'a-scene', 'fog', 'near', ['2', '8', '2']],
])('%s', async (slug, selector, component, name, shown) => {
  const { run, tick } = await attached(slug);
  await run();
  const seen = [property(selector, component, name)];
  while (seen.length < shown.length) {
    tick();
    seen.push(property(selector, component, name));
  }
  expect(seen).toEqual(shown);
});

it('animation-start-pause-resume', async () => {
  const { run, tick } = await attached('animation-start-pause-resume');
  await run();
  for (let i = 0; i < 5; i++) tick();
  expect(calls.map((c) => /emit\((\w+)/.exec(c)![1])).toEqual(['go', 'freeze', 'thaw', 'freeze', 'thaw', 'go']);
});
