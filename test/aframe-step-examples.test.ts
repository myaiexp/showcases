// @vitest-environment happy-dom
// Step-driven A-Frame examples: a card's round does what pressing the full view's buttons in order does
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import { cardStage, loadExample } from './aframe-card-stage.ts';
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
  'visible-group-and-update',
];

const AFRAME = {
  THREE: {
    Mesh: class {
      type = 'Mesh';
    },
    TorusKnotGeometry: class {},
    MeshStandardMaterial: class {},
  },
};

let calls: string[] = [];
let restore = (): void => {};
let dispose = (): void => {};
beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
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
  document.body.innerHTML = example.scene as string;
  const scene = document.querySelector('a-scene') as HTMLElement;
  const card = cardStage(scene);
  dispose = card.dispose;
  const bar = preview ? null : document.createElement('div');
  await example.run!({ ...card.stage, preview, bar, AFRAME, caption: (text: string) => void calls.push(`caption: ${text}`) } as unknown as Stage);
  const after = async (step: () => void) => {
    calls = [];
    step();
    // Longer than any follow-up a step schedules.
    await vi.advanceTimersByTimeAsync(1000);
    return { calls: [...calls], scene: scene.innerHTML };
  };
  return { after, tick: card.tick, buttons: [...(bar?.querySelectorAll('button') ?? [])] };
}

it.each(SLUGS)('%s', async (slug) => {
  const full = await mounted(slug, false);
  expect(full.buttons.length).toBeGreaterThan(1);
  const pressed = [];
  for (const button of full.buttons) pressed.push(await full.after(() => button.click()));
  dispose();

  const card = await mounted(slug, true);
  for (const expected of pressed) expect(await card.after(card.tick)).toEqual(expected);
});
