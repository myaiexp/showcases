// @vitest-environment happy-dom
// Event-driven animations on A-Frame's real animation component: a start event moves its entity every time, not only the first
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Entity } from '../packages/aframe/shared/types.ts';
import { cardStage, loadExample, sceneMarkup, stubCanvas } from './aframe-card-stage.ts';
import { entityScene, plainEntity } from './aframe-entities.ts';
import { exampleSources } from './example-sources.ts';

beforeEach(() => {
  stubCanvas();
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:https://gallery.test/asset');
});
afterEach(() => {
  vi.restoreAllMocks();
  delete window.__aframeHost;
  document.body.replaceChildren();
});

const FRAME = 20;
const TRANSFORMS = ['position', 'rotation', 'scale'] as const;
type Transform = (typeof TRANSFORMS)[number];
const isMoving = (name: string): boolean => name === 'id' || name.startsWith('animation') || (TRANSFORMS as readonly string[]).includes(name);

/** The parts of an animation's data these tests read. */
interface Tween {
  property: string;
  startEvents: string[];
  dur: number;
  delay: number;
}

/** The entity's animations that wait for an event and move, turn or scale it. */
function eventTweens(el: Entity): Tween[] {
  return Object.values(el.components)
    .filter((c) => c.name === 'animation')
    .map((c) => c.data as Tween)
    .filter((data) => data.startEvents.length > 0 && (TRANSFORMS as readonly string[]).includes(data.property));
}

/** Examples with an event-driven animation; those on a colour or on `visible` need a real scene's material. */
const SLUGS = [
  'a-cursor',
  'animation-chain-complete',
  'animation-set-attribute-vs-emit',
  'animation-start-pause-resume',
  'basic-scene-animate-on-events',
  'cursor-fuse-gaze',
  'entity-emit-start-event',
  'sound-play-on-click',
  'sound-pool-size',
];
const NOT_TRANSFORMS = ['animation-hover-colour', 'g360-gallery', 'g360-proxy-event-fade', 'visible-until-texture-loaded'];

describe('a start event moves its entity again on the second round', () => {
  it('covers every example with startEvents', () => {
    const found = exampleSources('aframe')
      .filter(([file, src]) => file.endsWith('/main.ts') && /animation\w*="[^"]*startEvents:/.test(src))
      .map(([file]) => file.replace('/main.ts', ''));
    expect(found.sort()).toEqual([...SLUGS, ...NOT_TRANSFORMS].sort());
  });

  it.each(SLUGS)('%s', async (slug) => {
    const doc = sceneMarkup(await loadExample(slug));
    const animated = [...doc.querySelectorAll('a-scene *')].filter((el) => el.getAttributeNames().some((name) => name.startsWith('animation')));
    const { scene, frame } = await entityScene(animated.map((el) => plainEntity(el, isMoving)).join(''));
    let tested = 0;
    for (const el of scene.querySelectorAll('a-entity')) {
      const tweens = eventTweens(el);
      for (let round = 1; round <= 2; round++) {
        for (const { property, startEvents, dur, delay } of tweens) {
          const vector = el.object3D[property as Transform];
          const seen: number[][] = [];
          el.emit(startEvents[0]!, null, false);
          for (let t = 0; t <= dur + delay + FRAME; t += FRAME) {
            frame(FRAME);
            seen.push([vector.x, vector.y, vector.z]);
          }
          const travel = Math.max(...[0, 1, 2].map((axis) => Math.max(...seen.map((v) => v[axis]!)) - Math.min(...seen.map((v) => v[axis]!))));
          expect(travel, `${startEvents[0]}, round ${round}: give the animation a from`).toBeGreaterThan(0.1);
          tested++;
        }
      }
    }
    expect(tested).toBeGreaterThan(0);
  });
});

it('the animation-start-pause-resume card slides the box the whole way on every round', async () => {
  const example = await loadExample('animation-start-pause-resume');
  const { scene, frame } = await entityScene(plainEntity(sceneMarkup(example).querySelector('#box')!, isMoving));
  const card = cardStage(scene);
  await example.run!(card.stage);
  const { position } = scene.querySelector('#box')!.object3D;
  const beat = card.timers.at(-1)!.ms;
  const travels: number[] = [];
  for (let round = 0; round < 5; round++) {
    const xs: number[] = [];
    // go, freeze, thaw, freeze, thaw
    for (let step = 0; step < 5; step++) {
      card.tick();
      for (let t = 0; t < beat; t += FRAME) {
        frame(FRAME);
        xs.push(position.x);
      }
    }
    travels.push(Math.max(...xs) - Math.min(...xs));
  }
  for (const travel of travels) expect(travel, `travel per round: ${travels.map((t) => t.toFixed(2)).join(', ')}`).toBeGreaterThan(3.9);
});
