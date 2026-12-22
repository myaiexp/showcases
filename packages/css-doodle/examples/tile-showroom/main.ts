// Tile showroom: a glazed floor in perspective, lit by a lamp that follows the pointer
import '@css-doodle/addons/spring';
import type { Mount } from '@/types.ts';
import { seeded } from '@/random.ts';
import { createShowcaseStage } from '../../shared/showcase-stage.ts';
import type { CSSDoodle } from '../../shared/types.ts';
import {
  GLAZES,
  LAYOUTS,
  TILT,
  buildCode,
  camera,
  floorSize,
  glazeOf,
  horizonY,
  layoutOf,
  reglaze,
  type ShowroomState,
} from './glaze.ts';
import './style.css';
import { createControls } from './ui.ts';

const mount: Mount = (el, ctx) => {
  const stage = createShowcaseStage(el, ctx);
  const { root, preview } = stage;
  const state: ShowroomState = { layout: 'hex', glaze: 'zellige', grout: 0.06, seed: 11 };
  const cap = preview ? 110 : 300;
  const rand = seeded(97);

  const scene = document.createElement('div');
  scene.className = 'sr-scene';
  const floor = document.createElement('div');
  floor.className = 'sr-floor';
  scene.append(floor);
  const dim = document.createElement('div');
  dim.className = 'sr-dim';
  const glow = document.createElement('div');
  glow.className = 'sr-glow';
  const fog = document.createElement('div');
  fog.className = 'sr-fog';
  const caption = document.createElement('div');
  caption.className = 'sr-caption';
  const title = document.createElement('b');
  const sub = document.createElement('span');
  caption.append(title, sub);
  root.append(scene, dim, glow, fog, caption);
  if (!preview) {
    const hint = document.createElement('p');
    hint.className = 'sr-hint';
    hint.textContent = 'Tap a tile to re-glaze it';
    root.append(hint);
  }

  let doodle: CSSDoodle | undefined;
  let cancelRestore = (): void => {};
  let size = { w: stage.width, h: stage.height };

  /** Sizes and tilts the floor plane for the current stage, and returns its size. */
  function placeFloor(): { width: number; height: number } {
    const { w, h } = size;
    const f = floorSize(w, h);
    root.classList.toggle('sr-narrow', w < 480);
    const cam = camera(w, h);
    const centerY = Math.round(h * 0.98);
    scene.style.perspective = `${cam.distance}px`;
    scene.style.perspectiveOrigin = `50% ${cam.originY}px`;
    root.style.setProperty('--horizon', `${Math.max(0, Math.round(horizonY(w, h, f, centerY)))}px`);
    Object.assign(floor.style, {
      width: `${f.width}px`,
      height: `${f.height}px`,
      left: `${Math.round((w - f.width) / 2)}px`,
      top: `${centerY - Math.round(f.height / 2)}px`,
      transform: `rotateX(${TILT}deg)`,
    });
    return f;
  }

  function render(): void {
    const f = placeFloor();
    const glaze = glazeOf(state.glaze);
    const layout = layoutOf(state.layout);
    // The seed is set in the code: setting the seed attribute would re-render once on its own first.
    const code = `@seed: ${state.seed};\n${buildCode(state, f, size.w, cap)}`;
    root.style.setProperty('--lamp', glaze.lamp);
    root.style.setProperty('--grout', glaze.grout);
    if (doodle) {
      // css-doodle keeps cells across a re-render and each eases its colour, so tapped tiles
      // would drift from the old collection's colour: wipe them with transitions off, restore later.
      const cells = [...(doodle.shadowRoot?.querySelectorAll<HTMLElement>('cell') ?? [])];
      for (const cell of cells) {
        cell.style.transition = 'none';
        cell.style.backgroundColor = '';
        cell.style.scale = '';
      }
      cancelRestore();
      cancelRestore = stage.after(250, () => {
        for (const cell of cells) cell.style.transition = '';
      });
      stage.setCode(doodle, code);
    } else {
      doodle = stage.doodle(code, { parent: floor, className: 'sr-tiles' });
      doodle.addEventListener('click:cell', (e) => glazeTile(e as CustomEvent<{ element: HTMLElement }>), {
        signal: stage.signal,
      });
    }
    title.textContent = layout.label;
    sub.textContent = glaze.label;
    controls?.sync();
  }

  /** A tapped tile takes a new glaze and springs; the doodle's own transition does the easing. */
  function glazeTile(e: CustomEvent<{ element: HTMLElement }>): void {
    const cell = e.detail.element;
    cell.style.backgroundColor = reglaze(glazeOf(state.glaze), rand, layoutOf(state.layout).families);
    cell.style.scale = '.9';
    stage.after(140, () => {
      cell.style.scale = '';
    });
  }

  let queued = false;
  function schedule(): void {
    if (queued) return;
    queued = true;
    const stop = stage.frame(() => {
      stop();
      queued = false;
      render();
    });
  }

  const controls = preview
    ? undefined
    : createControls(stage, state, {
        change: schedule,
        reshuffle() {
          state.seed = (state.seed * 7 + 13) % 9973;
          schedule();
        },
      });

  stage.onResize((w, h) => {
    if (Math.abs(w - size.w) < 2 && Math.abs(h - size.h) < 2) return;
    size = { w, h };
    schedule();
  });

  // The lamp: a screen-space pool that follows the pointer (a real one, or the ghost's).
  const lamp = (e: PointerEvent): void => {
    const r = root.getBoundingClientRect();
    root.style.setProperty('--lx', `${Math.round(e.clientX - r.left)}px`);
    root.style.setProperty('--ly', `${Math.round(e.clientY - r.top)}px`);
  };
  root.addEventListener('pointermove', lamp, { signal: stage.signal });
  root.addEventListener('pointerdown', lamp, { signal: stage.signal });
  root.style.setProperty('--lx', '50%');
  root.style.setProperty('--ly', '70%');
  stage.ghost(root, (t) => [0.5 + 0.3 * Math.sin(t * 0.55), 0.66 + 0.18 * Math.sin(t * 0.37 + 1)]);

  // Alive with no input: a script taps tiles like a reader would; a card also walks the
  // layouts and the glazes. In the full view the reader's first touch stops the tapping.
  const tapRandom = (): void => {
    const cells = doodle?.shadowRoot?.querySelectorAll<HTMLElement>('cell');
    if (!cells?.length) return;
    cells[Math.floor(rand() * cells.length)]!.click();
  };
  if (preview) {
    let step = 0;
    stage.every(3800, () => {
      step++;
      state.layout = LAYOUTS[step % LAYOUTS.length]!.id;
      state.glaze = GLAZES[(step * 2) % GLAZES.length]!.id;
      schedule();
    });
    stage.every(650, tapRandom);
  } else {
    const stopTaps = stage.every(1300, tapRandom);
    root.addEventListener(
      'pointerdown',
      (e) => {
        if (e.isTrusted) stopTaps();
      },
      { signal: stage.signal, capture: true },
    );
  }

  render();
  return stage.dispose;
};

export default mount;
