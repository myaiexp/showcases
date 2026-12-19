// Stipple still life: a lamp-lit still life painted into an Img becomes a density map; dots relax into its shadows
import { Bound, CanvasSpace, Group, Img, type Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { paintCaptions, paintLamp, paintPlate, PAPER } from './print.ts';
import { Density, Relaxer, seedSites, siteBudget } from './relax.ts';
import { ARRANGEMENTS, clampLight, lightAt, type Light } from './scene.ts';
import { paintStill } from './still.ts';
import { createUi } from './ui.ts';
import './style.css';

/** Screen pixels per pixel of the painted picture: coarse, since stippling blurs detail anyway. */
const CELL = 4;
/** Shed 8% of the sites after this many steps in a row each took over SHED_MS, never below SHED_FLOOR of the budget. */
const SHED_MS = 30;
const SHED_RUN = 10;
const SHED_FLOOR = 0.6;
/** The lamp's picture is repainted after this many pixels of travel (fewer when the reader drags it). */
const HOP = 12;
const DRAG_HOP = 6;
/** While orbiting, the picture waits for this many relaxation steps between repaints so the dots rest. */
const REST_STEPS = 24;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  const preview = stage.preview;
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: PAPER, retina: true, resize: true }));
  const form = space.getForm();

  let still: Img | null = null;
  let plate: Img | null = null;
  let density = Density.uniform(1, 1, 0);
  let sites: Pt[] = [];
  let bound: Bound | null = null;
  const relaxer = new Relaxer();

  let arrangement = 0;
  let light: Light = lightAt(0);
  let painted: Light | null = null;
  let orbit = true;
  let showCells = false;
  let dirtyStill = true;
  let dirtyPlate = true;
  let hands = false;
  let size = '';
  let minSites = 0;
  let orbitT = 0;

  const ui = preview ? null : createUi(stage, { arrange: () => ((hands = true), arrange()), cells: () => toggleCells(), orbit: () => toggleOrbit() });
  ui?.setArrangement(ARRANGEMENTS[0]!.name);

  /** Paints the picture for the current lamp and arrangement and turns its pixels into the density map. */
  const repaint = (): void => {
    if (!still) return;
    paintStill(still, ARRANGEMENTS[arrangement]!, light);
    still.loadPixels();
    density.fromPixels(still.data.data);
    painted = { ...light };
    dirtyStill = false;
    relaxer.restart();
  };

  /** Lays out for the current size: a fresh set of sites and the two low-resolution images. */
  const layout = (): void => {
    const w = space.width;
    const h = space.height;
    if (w < 10 || h < 10) return;
    still?.dispose();
    plate?.dispose();
    const lw = Math.max(8, Math.round(w / CELL));
    const lh = Math.max(8, Math.round(h / CELL));
    still = Img.blank([lw, lh], space, 1);
    plate = Img.blank([w, h], space);
    density = new Density(lw, lh, w, h);
    repaint();
    const budget = siteBudget(w, h, { preview, cores: navigator.hardwareConcurrency });
    minSites = Math.floor(budget * SHED_FLOOR);
    sites = seedSites(w, h, budget, 'stipple', density);
    relaxer.resetTiming();
    bound = Bound.fromGroup(Group.fromArray([[0, 0], [w, h]]));
    size = `${w}x${h}`;
    dirtyPlate = true;
  };

  const arrange = (): void => {
    arrangement = (arrangement + 1) % ARRANGEMENTS.length;
    ui?.setArrangement(ARRANGEMENTS[arrangement]!.name);
    dirtyStill = true;
  };
  const toggleCells = (): void => {
    showCells = !showCells;
    ui?.setCells(showCells);
    dirtyPlate = true;
  };
  const toggleOrbit = (): void => {
    hands = true;
    orbit = !orbit;
    ui?.setOrbit(orbit);
  };
  const takeOver = (): void => {
    hands = true;
    if (!orbit) return;
    orbit = false;
    ui?.setOrbit(false);
  };

  space.add({
    start: () => {
      layout();
    },
    resize: () => {
      if (`${space.width}x${space.height}` !== size) layout();
    },
    animate: (_time, ftime) => {
      const w = space.width;
      const h = space.height;
      if (!still || !plate || !bound) return;
      if (orbit) {
        orbitT += Math.min(ftime, 50) / 1000;
        light = lightAt(orbitT);
      }

      // Repaint the picture when the arrangement changed or the lamp has travelled a hop. While the lamp
      // orbits, a hop also waits for the dots to have rested, so the default motion settles between hops
      // instead of restarting the relaxation every few pixels.
      const travelled = !painted || Math.hypot((light.x - painted.x) * w, (light.y - painted.y) * h) > (orbit ? HOP : DRAG_HOP);
      const rested = !orbit || relaxer.settled || relaxer.steps >= REST_STEPS;
      if (dirtyStill || (travelled && rested)) {
        repaint();
      }
      if (relaxer.tick(sites, bound, density, () => performance.now(), SHED_MS)) dirtyPlate = true;
      // Adaptive cap: a device whose steps stay over budget gets fewer dots rather than a stalled frame.
      if (relaxer.overRun >= SHED_RUN && sites.length > minSites) {
        sites.length = Math.max(minSites, Math.floor(sites.length * 0.92));
        relaxer.resetTiming();
        dirtyPlate = true;
      }
      if (dirtyPlate) {
        paintPlate(plate, sites, density, showCells);
        dirtyPlate = false;
      }
      // plate.current is the canvas that paintPlate draws on; Img.image would be its (empty) <img> element.
      form.image([[0, 0], [w, h]], plate.current);
      paintLamp(form, light.x * w, light.y * h, preview ? 5 : 7);
      paintCaptions(form, w, preview ? 'Still life, in stipple' : `Still life, in stipple: ${ARRANGEMENTS[arrangement]!.name}`, sites.length, w < 480);
    },
  });

  if (!preview) {
    const { signal } = stage;
    const place = (e: PointerEvent): void => {
      const r = space.element.getBoundingClientRect();
      light = clampLight({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
    };
    stage.root.addEventListener(
      'pointerdown',
      (e) => {
        if (ui?.contains(e.target)) return;
        takeOver();
        place(e);
        stage.root.setPointerCapture(e.pointerId);
      },
      { signal },
    );
    stage.root.addEventListener(
      'pointermove',
      (e) => {
        if (e.buttons && !ui?.contains(e.target)) place(e);
      },
      { signal },
    );
    stage.root.addEventListener(
      'keydown',
      (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const step = e.shiftKey ? 0.06 : 0.02;
        const dir: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        const k = e.key.toLowerCase();
        if (dir[e.key]) {
          takeOver();
          light = clampLight({ x: light.x + dir[e.key]![0], y: light.y + dir[e.key]![1] });
        } else if (k === 'a') (hands = true), arrange();
        else if (k === 'c') toggleCells();
        else if (k === 'o') toggleOrbit();
        else return;
        e.preventDefault();
      },
      { signal },
    );
  }
  // Until the reader arranges things themselves the table rearranges on its own, in the card and the full view.
  stage.every(preview ? 15000 : 20000, () => {
    if (!hands) arrange();
  });
  if (!preview) stage.root.addEventListener('pointerdown', () => (hands = true), { signal: stage.signal, once: true });

  stage.onDispose(() => {
    still?.dispose();
    plate?.dispose();
  });

  space.play();
  return stage.dispose;
};

export default mount;
