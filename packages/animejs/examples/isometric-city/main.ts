// Isometric City: assembles, lives a day, sinks, re-seeds
import { createScope, utils } from 'animejs';
import type { JSAnimation, Scope } from 'animejs';
import type { Mount } from '@/types.ts';
import { assemble, growTo, raise, ripple, setLights, sink } from './choreo.ts';
import { generateCity } from './city.ts';
import type { City } from './city.ts';
import { createCycle, NIGHT_FROM, NIGHT_TO } from './cycle.ts';
import { addBuilding, buildCity, clearCity, createWorld, fitWorld } from './scene.ts';
import type { CityDom } from './scene.ts';
import { createTraffic } from './traffic.ts';
import type { Traffic } from './traffic.ts';
import { createControls } from './controls.ts';
import './style.css';

const PREVIEW_SEEDS = [31, 1187, 640, 2290, 75];

const mount: Mount = (el, { preview }) => {
  const n = preview ? 6 : 9;
  const stage = document.createElement('div');
  stage.className = 'stage';
  stage.innerHTML = '<div class="stars"></div><div class="orb"></div>';
  el.append(stage);
  const world = createWorld(stage, n);

  let dead = false;
  let busy = true;
  let night = false;
  let seed = preview ? PREVIEW_SEEDS[0]! : 4217;
  let city: City | undefined;
  let dom: CityDom | undefined;
  let traffic: Traffic | undefined;
  let cityScope: Scope | undefined; // owns every animation of the current city; reverted when it sinks

  const base = createScope({ root: el }); // owns the day cycle and the timers
  const controls = preview ? undefined : createControls(stage);

  const fit = (): void => fitWorld(world, n, el.clientWidth, el.clientHeight, controls ? controls.height() + 6 : 0);
  const observer = new ResizeObserver(fit);
  observer.observe(el);
  fit();

  // Short-lived animations (taps, lights) live outside the scope so it never grows.
  const live = new Set<JSAnimation>();
  const track = (a: JSAnimation): void => {
    for (const old of live) if (old.completed || old.cancelled) live.delete(old);
    live.add(a);
    a.then(() => live.delete(a));
  };

  const onPhase = (p: number): void => {
    const on = p >= NIGHT_FROM && p < NIGHT_TO;
    if (on !== night) {
      night = on;
      if (dom) track(setLights(dom, on));
    }
    controls?.showPhase(p);
  };

  const cycle = base.execute(() => createCycle(stage, preview ? 11000 : 34000, onPhase));
  cycle.seek(preview ? 0.08 : 0.2);

  let pause: ReturnType<typeof setTimeout> | undefined;
  const wait = (ms: number): Promise<void> => new Promise((resolve) => (pause = setTimeout(resolve, ms)));

  const show = async (next: number): Promise<void> => {
    seed = next;
    controls?.setSeed(seed);
    city = generateCity(seed, n);
    dom = buildCity(world.plane, city);
    for (const w of dom.windows) w.style.opacity = night ? '1' : '0';
    cityScope = createScope({ root: stage });
    let done!: JSAnimation;
    cityScope.execute(() => {
      done = assemble(city!, dom!);
      traffic = createTraffic(world.plane, stage, city!, preview ? 3 : 5);
      traffic.start();
    });
    await done;
  };

  const hide = async (): Promise<void> => {
    if (!city || !dom || !traffic || !cityScope) return;
    const [c, d, t, s] = [city, dom, traffic, cityScope];
    let done!: JSAnimation;
    s.execute(() => {
      done = sink(c, d, t.cars);
    });
    await done;
    s.revert();
    clearCity(d);
    t.cars.forEach((car) => car.remove());
    t.svg.remove();
    dom = undefined;
  };

  const regrow = async (next: number): Promise<void> => {
    busy = true;
    await hide();
    if (dead) return;
    await show(next);
    busy = false;
  };

  const tap = (e: Event): void => {
    const hit = (e.target as HTMLElement).closest<HTMLElement>('[data-i]');
    if (!hit || busy || !city || !dom) return;
    const i = Number(hit.dataset.i);
    const cell = city.cells[i]!;
    const existing = dom.buildings.get(i);
    if (existing) {
      track(raise(existing));
    } else if (cell.kind === 'lot') {
      cell.kind = 'building';
      cell.floors = utils.random(2, 4);
      dom.tiles[i]!.className = 'tile building';
      const block = addBuilding(world.plane, dom, cell);
      for (const w of block.querySelectorAll<HTMLElement>('.win')) w.style.opacity = night ? '1' : '0';
      track(growTo(block, cell.floors));
    } else {
      return;
    }
    track(ripple(city, dom, i));
  };

  if (controls) {
    stage.addEventListener('click', tap);
    controls.onNewCity(() => {
      if (!busy) void regrow(utils.random(100, 99999));
    });
    controls.onSeed((value) => {
      if (!busy && value !== seed) void regrow(value);
    });
    controls.onScrub((p) => {
      cycle.tl.pause();
      cycle.seek(p);
    });
    controls.onAuto((auto) => (auto ? cycle.tl.play() : cycle.tl.pause()));
    void show(seed).then(() => (busy = false));
  } else {
    // Preview: no input at all. Assemble, hold for a day, sink, re-seed, again.
    void (async () => {
      let k = 0;
      while (!dead) {
        await show(PREVIEW_SEEDS[k++ % PREVIEW_SEEDS.length]!);
        if (dead) return;
        await wait(8200);
        if (dead) return;
        await hide();
      }
    })();
  }

  return () => {
    dead = true;
    clearTimeout(pause);
    observer.disconnect();
    stage.removeEventListener('click', tap);
    live.forEach((a) => a.revert());
    cityScope?.revert();
    base.revert();
    stage.remove();
  };
};

export default mount;
