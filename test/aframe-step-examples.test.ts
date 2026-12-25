// @vitest-environment happy-dom
// Step-driven A-Frame examples: a card's round does what using the full view's controls in order does.
// Both sides run the same steps on inert stand-ins, so this cannot tell whether a step has any effect:
// on the real A-Frame, aframe-step-effects.test.ts checks that for steps, aframe-start-events.test.ts for
// animations and aframe-switch-effects.test.ts for debug-flush-to-dom and basic-scene-lighting.
// visible-group-and-update calls its component's update(), which the stand-ins lack: aframe-step-effects.test.ts only.
import * as THREE from 'three';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import { cardStage, loadExample, stubCanvas } from './aframe-card-stage.ts';
import { fakeEntities } from './aframe-fake-entity.ts';

/** Examples whose card and full view run one list of steps, a button per step. */
const SLUGS = [
  'component-init-triggers',
  'component-update-schema',
  'cursor-down-up-events',
  'entity-child-events',
  'entity-component-events',
  'entity-destroy',
  'entity-emit-bubbles',
  'entity-emit-start-event',
  'entity-flush-to-dom',
  'entity-object3d-map',
  'entity-pause-play',
  'entity-remove-attribute',
  'entity-set-attribute-clobber',
  'entity-state-properties',
  'entity-states',
  'pool-request-and-return',
  'three-set-object3d-light',
];

/** Examples with one action: the card's timer and the full view's one button (those the stand-in entities can run). */
const ONE_ACTION = ['js-binding-listeners', 'writing-log-component-schema'];

/** Examples that show one of a list of values: the card walks the full view's select from its second option (those the stand-in entities can run). */
const VALUES = [
  'basic-scene-text',
  'basic-scene-transform-steps',
  'camera-switch-active',
  'ecs-compose-vehicles',
  'entity-compose-components',
  'g360-link-from-standard-components',
  'mixins-merging',
  'renderer-tone-mapping-exposure',
  'text-textfontset-event',
  'utils-get-url-parameter',
];

/** Examples that switch one thing on and off: the card does what clicking the full view's first checkbox does. */
const FLIPS = [
  'background-color-transparent',
  'basic-scene-lighting',
  'debug-flush-to-dom',
  'faq-render-order',
  'reflection-default-environment',
  'renderer-sort-transparent-objects',
];

const AFRAME = { THREE, utils: { getUrlParameter: (name: string) => new URLSearchParams(location.search).get(name) ?? '' } };

let calls: string[] = [];
let restore = (): void => {};
let dispose = (): void => {};
beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
  stubCanvas();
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

/** Mounts an example; `after(step)` runs a step and says what it called, captioned and left in the scene. */
async function mounted(slug: string, preview: boolean) {
  const example = await loadExample(slug);
  document.body.innerHTML = typeof example.scene === 'string' ? example.scene : example.scene({ preview });
  const scene = document.querySelector('a-scene') as HTMLElement;
  const card = cardStage(scene);
  dispose = card.dispose;
  const bar = preview ? null : document.createElement('div');
  // A checkbox reports a click only while it is in the document.
  if (bar) document.body.append(bar);
  await example.run!({ ...card.stage, preview, bar, AFRAME, caption: (text: string) => void calls.push(`caption: ${text}`) } as unknown as Stage);
  const after = async (step: () => void) => {
    calls = [];
    step();
    // Longer than any follow-up a step schedules.
    await vi.advanceTimersByTimeAsync(1000);
    return { calls: [...calls], scene: scene.outerHTML };
  };
  return { after, tick: card.tick, buttons: [...(bar?.querySelectorAll('button') ?? [])], select: bar?.querySelector('select'), checkbox: bar?.querySelector<HTMLInputElement>('input[type=checkbox]') };
}

it.each(SLUGS)('%s', async (slug) => {
  const full = await mounted(slug, false);
  expect(full.buttons.length).toBeGreaterThan(1);
  const pressed = [];
  // Twice round: a step may leave something behind that changes the next round.
  for (const button of [...full.buttons, ...full.buttons]) pressed.push(await full.after(() => button.click()));
  dispose();

  const card = await mounted(slug, true);
  for (const expected of pressed) expect(await card.after(card.tick)).toEqual(expected);
});

it.each(ONE_ACTION)('%s', async (slug) => {
  const full = await mounted(slug, false);
  expect(full.buttons).toHaveLength(1);
  const pressed = [];
  for (let n = 0; n < 3; n++) pressed.push(await full.after(() => full.buttons[0]!.click()));
  dispose();

  const card = await mounted(slug, true);
  for (const expected of pressed) expect(await card.after(card.tick)).toEqual(expected);
});

it.each(VALUES)('%s', async (slug) => {
  const full = await mounted(slug, false);
  const select = full.select!;
  expect(select.selectedIndex).toBe(0);
  const picked = [];
  // Every value after the first, and round to the first again.
  for (let n = 1; n <= select.options.length; n++) {
    picked.push(
      await full.after(() => {
        select.selectedIndex = n % select.options.length;
        select.dispatchEvent(new Event('change'));
      }),
    );
  }
  dispose();

  const card = await mounted(slug, true);
  for (const expected of picked) expect(await card.after(card.tick)).toEqual(expected);
});

it.each(FLIPS)('%s', async (slug) => {
  const full = await mounted(slug, false);
  const clicked = [];
  for (let n = 0; n < 3; n++) {
    clicked.push(
      await full.after(() => {
        // The timers both views run, such as a live read-out, come before the card's own.
        full.tick();
        full.checkbox!.click();
      }),
    );
  }
  expect(clicked[0]).not.toEqual(clicked[1]);
  dispose();

  const card = await mounted(slug, true);
  for (const expected of clicked) expect(await card.after(card.tick)).toEqual(expected);
});
