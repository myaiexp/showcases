// Choreography: assemble, sink, raise and light a city
import { animate, spring, stagger, utils } from 'animejs';
import type { AnimationParams, JSAnimation } from 'animejs';
import { MAX_FLOORS } from './city.ts';
import type { City } from './city.ts';
import type { CityDom } from './scene.ts';
import { FLOOR } from './scene.ts';

const rise = (): ReturnType<typeof spring> => spring({ bounce: 0.42, duration: 900 });

// Ground flips in from the centre, buildings climb floor by floor on springs (centre first, a little
// random), trees pop in last. Resolves with the animation that finishes the build.
export const assemble = (city: City, dom: CityDom): JSAnimation => {
  const { n } = city;
  const grid = [n, n];
  const fromCentre = stagger(80, { grid, from: 'center' });
  animate(dom.tiles, {
    opacity: [0, 1],
    translateZ: [-90, 0],
    rotateY: [100, 0],
    duration: 700,
    ease: 'outCubic',
    delay: fromCentre,
  });

  // Buildings are a sparse subset of the grid, so `use` reads each one's own cell index from data-i.
  const blockDelay = stagger(70, { grid, from: 'center', use: 'data-i', total: n * n, start: 650, jitter: 80, seed: city.seed });
  const build = animate([...dom.buildings.values()], {
    '--h': { from: 0, to: (el: HTMLElement) => Number(el.dataset.floors ?? 1) * FLOOR },
    ease: rise(),
    delay: blockDelay,
  } as AnimationParams);
  animate(dom.trees, {
    '--s': [0, 1],
    ease: spring({ bounce: 0.5, duration: 600 }),
    delay: stagger([1100, 1900], { from: 'random' }),
  });
  if (dom.water.length) {
    animate(dom.water, {
      '--glint': [0, 1],
      duration: 1800,
      loop: true,
      alternate: true,
      ease: 'inOutSine',
      delay: stagger(220, { grid, from: 'first' }),
    });
  }
  return build;
};

// Everything sinks away from the centre outward, then the caller removes the DOM.
export const sink = (city: City, dom: CityDom, cars: HTMLElement[]): JSAnimation => {
  const grid = [city.n, city.n];
  const out = stagger(45, { grid, from: 'center', use: 'data-i', total: city.n * city.n });
  animate(cars, { opacity: 0, duration: 300 });
  animate(dom.trees, { '--s': 0, duration: 350, ease: 'inBack', delay: stagger([0, 300], { from: 'random' }) });
  animate([...dom.buildings.values()], {
    '--h': 0,
    duration: 650,
    ease: 'inBack(1.4)',
    delay: out,
  });
  return animate(dom.tiles, {
    translateZ: -90,
    rotateY: 100,
    opacity: 0,
    duration: 550,
    ease: 'inCubic',
    delay: stagger(45, { grid, from: 'center', start: 350 }),
  });
};

// A springy bounce for a block that just grew by `by` floors.
export const growTo = (b: HTMLElement, floors: number, delay = 0): JSAnimation => {
  b.dataset.floors = String(floors);
  return animate(b, { '--h': floors * FLOOR, ease: rise(), delay });
};

export const raise = (b: HTMLElement): JSAnimation => {
  const now = Number(b.dataset.floors ?? 1);
  if (now >= MAX_FLOORS) {
    return animate(b, { '--h': [now * FLOOR, (now + 0.6) * FLOOR, now * FLOOR], duration: 500, ease: 'outQuad' });
  }
  return growTo(b, Math.min(MAX_FLOORS, now + utils.random(2, 3)));
};

// A ripple through the ground from the tapped tile.
export const ripple = (city: City, dom: CityDom, index: number): JSAnimation =>
  animate(dom.tiles, {
    translateZ: [{ to: 7, duration: 160 }, { to: 0, duration: 380, ease: spring({ bounce: 0.5 }) }],
    delay: stagger(36, { grid: [city.n, city.n], from: index }),
  });

// Windows switch on (or off) in a random order across the whole city.
export const setLights = (dom: CityDom, on: boolean): JSAnimation =>
  animate(dom.windows, {
    opacity: on ? 1 : 0,
    duration: 420,
    ease: 'outQuad',
    delay: stagger([0, on ? 2600 : 1400], { from: 'random' }),
  });
