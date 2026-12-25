// @vitest-environment happy-dom
// Every step of the step-driven examples changes something three.js draws from, on A-Frame's real components, and
// goes on doing so when the steps come round again: A-Frame skips a component's update when its data is unchanged.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { stubCanvas } from './aframe-card-stage.ts';
import { drawn, drawnExample, settled } from './aframe-drawn.ts';
import { exampleSources } from './example-sources.ts';
import { stripComments } from './source-text.ts';

/** Examples whose every step changes the scene at once. */
const DRAWN = [
  'component-access-members',
  'component-remove-handler',
  'component-update-schema',
  'entity-child-events',
  'entity-component-events',
  'entity-object3d-map',
  'entity-remove-attribute',
  'entity-set-attribute-clobber',
  'entity-set-attribute-forms',
  'entity-states',
  'js-get-attribute-values',
  'js-object3d-direct-updates',
  'mc-random-color-component',
  'mc-voxel-entity-component',
  'position-update-object3d',
  'rotation-relative-and-update',
  'scale-relative-and-update',
  'three-set-object3d-light',
  'visible-group-and-update',
];

/** Examples that pause and play an animated entity. */
const PAUSED = ['entity-pause-play', 'entity-state-properties'];

/** Examples with a step that changes nothing in the scene by itself, and why. */
const NOT_DRAWN: Record<string, string> = {
  'best-practices-object3d-vs-setattribute': 'times a loop that ends where it began',
  'component-init-triggers': 're-attaches a component that sets the same colour',
  'component-lifecycle-log': 'logs the handlers; the speed shows only while frames run',
  'cursor-down-up-events': 'needs a raycaster hit',
  'entity-components-property': 'needs a camera; the pulse ends by itself',
  'entity-destroy': 'destroy() on an attached entity is ignored, which is the point',
  'entity-emit-bubbles': 'only logs events',
  'entity-emit-start-event': 'starts an animation: aframe-start-events.test.ts',
  'entity-flush-to-dom': 'flushToDOM() writes attributes: checked below',
  'js-binding-listeners': 'only logs events',
  'pool-request-and-return': 'needs the pool component: aframe-pool.test.ts',
  'utils-entity-component-property': 'two steps only read',
  'utils-throttle-leading-trailing': 'moves the dot over 600 ms of timers',
  'writing-log-component-schema': 'only logs',
};

let dispose = (): void => {};
beforeEach(() => {
  // happy-dom reads no pixels back; an example only needs a src that is not empty.
  stubCanvas();
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AAAA');
});
afterEach(() => {
  dispose();
  dispose = () => {};
  vi.restoreAllMocks();
  delete window.__aframeHost;
  document.body.replaceChildren();
});

async function mounted(slug: string, preview: boolean) {
  const view = await drawnExample(slug, { preview });
  dispose = view.dispose;
  return { ...view, buttons: [...view.bar.querySelectorAll('button')] };
}

it('covers every example that calls runSteps()', () => {
  const found = exampleSources('aframe')
    .filter(([, src]) => /\brunSteps\(/.test(stripComments(src)))
    .map(([file]) => file.split('/')[0]!);
  expect(found.sort()).toEqual([...DRAWN, ...PAUSED, ...Object.keys(NOT_DRAWN)].sort());
});

/** Runs `steps` one at a time; returns the places in the list of those that left the scene as it was. */
async function idleSteps(scene: Parameters<typeof drawn>[0], steps: readonly (() => void)[]): Promise<number[]> {
  const idle: number[] = [];
  for (const [i, step] of steps.entries()) {
    const before = drawn(scene);
    step();
    await settled();
    if (drawn(scene) === before) idle.push(i);
  }
  return idle;
}

/** Enough beats or presses of a one-button example to go round the longest list of steps twice. */
const ROUNDS = 20;

it.each(DRAWN)('%s: every step changes the scene, on every round', async (slug) => {
  const card = await mounted(slug, true);
  expect(await idleSteps(card.scene.object3D, Array<() => void>(ROUNDS).fill(card.tick)), 'beats of the card').toEqual([]);
  dispose();
  document.body.replaceChildren();

  const full = await mounted(slug, false);
  const { buttons } = full;
  expect(buttons).not.toHaveLength(0);
  const presses = Array.from({ length: ROUNDS }, (_, i) => () => buttons[i % buttons.length]!.click());
  expect(await idleSteps(full.scene.object3D, presses), 'presses in the full view').toEqual([]);
});

it.each(PAUSED)('%s: pause() stops the entity and play() starts it again, on every round', async (slug) => {
  const { scene, frame, tick } = await mounted(slug, true);
  const moves = (): boolean => {
    const before = drawn(scene.object3D);
    for (let t = 0; t < 200; t += 20) frame(20);
    return drawn(scene.object3D) !== before;
  };
  expect(moves()).toBe(true);
  for (const moving of [false, true, false, true]) {
    tick();
    expect(moves()).toBe(moving);
  }
});

it('visible-group-and-update: each beat and each button flips the group, whichever was pressed before, and the caption says so', async () => {
  const card = await mounted('visible-group-and-update', true);
  for (let beat = 1; beat <= 8; beat++) {
    card.tick();
    expect(card.scene.querySelector('#group')!.object3D.visible).toBe(beat % 2 === 0);
    expect(card.captions.at(-1)).toMatch(new RegExp(`: visible = ${beat % 2 === 0}$`));
  }
  dispose();
  document.body.replaceChildren();

  const { scene, buttons, captions } = await mounted('visible-group-and-update', false);
  const { object3D } = scene.querySelector('#group')!;
  const [attribute, three] = buttons;
  let visible = true;
  for (const button of [three, attribute, attribute, three, three, attribute, three, attribute, attribute]) {
    button!.click();
    visible = !visible;
    expect(object3D.visible).toBe(visible);
    expect(captions.at(-1)).toMatch(new RegExp(`: visible = ${visible}$`));
  }
});

it('entity-flush-to-dom: recolouring changes the entities and flushToDOM() the DOM text, on every round', async () => {
  const { scene, buttons } = await mounted('entity-flush-to-dom', false);
  const [recolour, flush, flushAll] = buttons;
  const text = (id: string): string | null => Element.prototype.getAttribute.call(scene.querySelector(id)!, 'material');
  for (let round = 0; round < 3; round++) {
    const before = { drawn: drawn(scene.object3D), e: text('#e'), kid: text('#kid') };
    recolour!.click();
    expect(drawn(scene.object3D)).not.toBe(before.drawn);
    expect([text('#e'), text('#kid')]).toEqual([before.e, before.kid]);
    flush!.click();
    expect(text('#e')).not.toBe(before.e);
    expect(text('#kid')).toBe(before.kid);
    flushAll!.click();
    expect(text('#kid')).not.toBe(before.kid);
  }
});
