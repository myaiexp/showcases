// @vitest-environment happy-dom
// The A-Frame cards' pretend mouse: where each touring card takes it, how fast, and where it clicks
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tour } from '../packages/aframe/shared/ghost.ts';
import { cardStage, loadExample } from './aframe-card-stage.ts';

type Stop = [x: number, y: number, does: 'click' | 'hover'];

/** A scene with a 1000×1000 canvas that records the mouse on it, and the entities the examples look up. */
function mouseScene() {
  const scene = document.createElement('div');
  scene.innerHTML = '<a-entity id="cursor"></a-entity><a-entity id="board"></a-entity><a-sky id="image-360"></a-sky>';
  const canvas = document.createElement('canvas');
  canvas.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 1000);
  // As A-Frame's: a component's data, here with nothing set.
  Object.assign(scene, { canvas, getAttribute: (name: string) => (name === 'cursor' ? {} : null) });
  const events: { type: string; x: number; y: number; at: number }[] = [];
  for (const type of ['mousemove', 'mousedown', 'mouseup'])
    canvas.addEventListener(type, (e) => {
      const { clientX, clientY } = e as MouseEvent;
      events.push({ type, x: clientX / 1000, y: clientY / 1000, at: performance.now() });
    });
  return { scene, events };
}

let dispose = (): void => {};
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
});
afterEach(() => {
  dispose();
  dispose = () => {};
  delete window.__aframeHost;
  vi.useRealTimers();
});

/** Ticks a card's timer once, lets the glide end, and says where the pointer stopped, what it did and how long it took. */
async function nextStop(card: ReturnType<typeof cardStage>, events: ReturnType<typeof mouseScene>['events'], wait: number) {
  events.length = 0;
  const start = performance.now();
  card.tick();
  await vi.advanceTimersByTimeAsync(wait);
  const { x, y } = events.at(-1)!;
  const lastMove = events.findLast((e) => e.type === 'mousemove')!;
  const presses = events.filter((e) => e.type !== 'mousemove').map((e) => e.type);
  expect([[], ['mousedown', 'mouseup']]).toContainEqual(presses);
  const stop: Stop = [Number(x.toFixed(3)), Number(y.toFixed(3)), presses.length ? 'click' : 'hover'];
  return { stop, took: lastMove.at - start };
}

/** Each touring card: its beat (`timers` when the card runs others too), its glide, and its stops from the first one on (a tour starts at its list's second spot). */
const CARDS: Record<string, { every: number; timers?: number[]; glide: number; stops: Stop[] }> = {
  'cursor-mouse-click': { every: 1400, glide: 700, stops: [[0.5, 0.5, 'click'], [0.7, 0.5, 'click'], [0.3, 0.5, 'click']] },
  'mc-click-spawn-listener': {
    every: 1000,
    glide: 300,
    stops: [[0.35, 0.7, 'click'], [0.65, 0.78, 'click'], [0.5, 0.65, 'click'], [0.25, 0.76, 'click'], [0.75, 0.7, 'click'], [0.5, 0.75, 'click']],
  },
  'cursor-states-and-events': {
    every: 1200,
    glide: 500,
    stops: [[0.5, 0.45, 'click'], [0.7, 0.45, 'click'], [0.9, 0.45, 'click'], [0.3, 0.45, 'click']],
  },
  'cursor-raycaster-config': { every: 1300, glide: 500, stops: [[0.5, 0.5, 'click'], [0.65, 0.5, 'click'], [0.35, 0.5, 'click']] },
  'g360-gallery': { every: 2400, glide: 500, stops: [[0.5, 0.62, 'click'], [0.38, 0.62, 'click'], [0.62, 0.62, 'click']] },
  'g360-proxy-event-fade': { every: 2600, glide: 500, stops: [[0.5, 0.58, 'click']] },
  'basic-scene-animate-on-events': { every: 1500, glide: 500, stops: [[0.5, 0.45, 'click'], [0.1, 0.1, 'hover'], [0.5, 0.45, 'hover']] },
  'interactions-event-set': {
    every: 1300,
    glide: 600,
    stops: [[0.5, 0.55, 'hover'], [0.76, 0.55, 'click'], [0.5, 0.9, 'hover'], [0.24, 0.55, 'hover']],
  },
  'g360-hover-feedback': { every: 1200, glide: 500, stops: [[0.5, 0.46, 'click'], [0.7, 0.46, 'hover'], [0.3, 0.46, 'hover']] },
  'animation-hover-colour': { every: 1400, glide: 500, stops: [[0.5, 0.5, 'hover'], [0.1, 0.5, 'hover']] },
  'cursor-mouse-cursor-style': { every: 1500, timers: [150, 1500], glide: 600, stops: [[0.5, 0.5, 'hover'], [0.1, 0.5, 'hover']] },
  'interactions-change-color-on-hover': { every: 1200, glide: 500, stops: [[0.7, 0.5, 'hover'], [0.5, 0.05, 'hover'], [0.3, 0.5, 'hover']] },
  'text-needs-geometry-to-raycast': { every: 1300, glide: 600, stops: [[0.72, 0.4, 'hover'], [0.28, 0.4, 'hover']] },
};

describe('touring cards', () => {
  it.each(Object.entries(CARDS))('%s visits its stops in order, round and round', async (slug, { every, timers = [every], glide, stops }) => {
    const example = await loadExample(slug);
    const { scene, events } = mouseScene();
    const card = cardStage(scene);
    dispose = card.dispose;
    await example.run!(card.stage);
    expect(card.timers.map((t) => t.ms)).toEqual(timers);
    for (const expected of [...stops, ...stops]) {
      const { stop, took } = await nextStop(card, events, every);
      expect(stop).toEqual(expected);
      expect(took).toBeGreaterThanOrEqual(glide);
      expect(took).toBeLessThan(glide + 40);
    }
  });
});

describe('tour', () => {
  function toured(...args: Parameters<typeof tour> extends [unknown, ...infer Rest] ? Rest : never) {
    const { scene, events } = mouseScene();
    const card = cardStage(scene);
    dispose = card.dispose;
    tour(card.stage, ...args);
    return { card, events };
  }

  it('cycles through however many spots it is given, clicking all but the hover ones', async () => {
    const { card, events } = toured([[0.1, 0.2], [0.3, 0.4, 'hover'], [0.5, 0.6], [0.7, 0.8, 'hover'], [0.9, 1]], { every: 1000, glide: 200 });
    const stops: Stop[] = [];
    for (let i = 0; i < 6; i++) stops.push((await nextStop(card, events, 1000)).stop);
    expect(stops).toEqual([[0.3, 0.4, 'hover'], [0.5, 0.6, 'click'], [0.7, 0.8, 'hover'], [0.9, 1, 'click'], [0.1, 0.2, 'click'], [0.3, 0.4, 'hover']]);
  });

  it('puts the pointer at `from` before the first glide', () => {
    const { events } = toured([[0.5, 0.5]], { every: 1000, glide: 200, from: [0.1, 0.9] });
    expect(events).toMatchObject([{ type: 'mousemove', x: 0.1, y: 0.9 }]);
  });

  it('sends nothing until its first beat without `from`', () => {
    expect(toured([[0.5, 0.5]], { every: 1000, glide: 200 }).events).toEqual([]);
  });

  it('does not click once the card is gone, even halfway through a glide', async () => {
    const { card, events } = toured([[0.9, 0.9]], { every: 1000, glide: 400 });
    card.tick();
    await vi.advanceTimersByTimeAsync(200);
    expect(events.length).toBeGreaterThan(0);
    events.length = 0;
    card.dispose();
    await vi.advanceTimersByTimeAsync(2000);
    expect(events).toEqual([]);
  });
});
