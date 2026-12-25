// The flake: twelve instances of one symbol, a live small ring and a big ring that unfolds
import paper from 'paper';
import { combine } from '../../shared/combine.ts';
import type { Stage } from '../../shared/stage.ts';
import { type Layout, placeAt } from './layout.ts';
import type { Wedge } from './wedge.ts';

export type FlakeState = 'folded' | 'unfolding' | 'open' | 'folding';

export interface Flake {
  readonly state: FlakeState;
  /** Replaces the symbol's item with a clone of the current wedge; both rings follow. */
  setShape(item: paper.PathItem): void;
  /** Moves the wedge, the live ring and the open ring to a new layout. */
  layout(l: Layout): void;
  unfold(): void;
  fold(): void;
  /** Turns the rings slowly; call from onFrame with the frame's seconds. */
  spin(seconds: number): void;
  /** The twelve wedges united into one path, as SVG markup. Slow: call on a click only. */
  exportSvg(color: string): string;
}

const COPIES = 12;
const STEP = 360 / COPIES;
/** Odd copies are mirrored; the angle a copy sits at, taking the short way round. */
const place = (k: number): number => (k <= COPIES / 2 ? k * STEP : k * STEP - 360);
/** Copies next to the wedge move first, the one opposite last. */
const ring = (k: number): number => Math.min(k, COPIES - k);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export function createFlake(stage: Stage, wedge: Wedge, onState: () => void): Flake {
  const { Group, Point, SymbolDefinition, SymbolItem } = paper;
  const origin = new Point(0, 0);
  let state: FlakeState = 'folded';
  let current: Layout | null = null;

  const makeDefinition = (item: paper.PathItem): paper.SymbolDefinition => {
    const clone = item.clone({ insert: false });
    clone.shadowColor = null;
    // dontCenter keeps the wedge's own coordinates, so its apex stays at the flake centre.
    return new SymbolDefinition(clone, true);
  };
  let definition = makeDefinition(wedge.item);

  /** Twelve hinge groups, each holding one instance of the shared definition. */
  function makeRing(visible: boolean): { group: paper.Group; hinges: paper.Group[]; syms: paper.SymbolItem[] } {
    const group = new Group({ applyMatrix: false, pivot: origin, visible });
    const syms: paper.SymbolItem[] = [];
    const hinges: paper.Group[] = [];
    for (let k = 0; k < COPIES; k++) {
      const sym = new SymbolItem(definition);
      // Reflection across the wedge's own axis: with the rotation, neighbours meet on fold lines.
      if (k % 2) sym.scale(1, -1, origin);
      syms.push(sym);
      hinges.push(new Group({ applyMatrix: false, pivot: origin, children: [sym], parent: group }));
    }
    return { group, hinges, syms };
  }
  const big = makeRing(false);
  const live = makeRing(true);
  live.hinges.forEach((h, k) => void (h.rotation = place(k)));
  const root = big.group;

  // The open ring's pose is one number, `fraction` (0 folded, 1 open), so a single tween drives it.
  let fraction = 0;
  let spinAngle = 0;
  let foldedAngle = -90;
  let liveAngle = 0;
  const poseRoot = (): void => {
    if (!current) return;
    const { wedge: w, open: o } = current;
    placeAt(
      root,
      { x: lerp(w.x, o.x, fraction), y: lerp(w.y, o.y, fraction), scale: lerp(w.scale, o.scale, fraction) },
      lerp(foldedAngle, spinAngle, fraction),
    );
  };
  const poseLive = (): void => {
    if (current) placeAt(live.group, current.live, liveAngle);
  };
  Object.defineProperty(root, 'fraction', {
    configurable: true,
    get: () => fraction,
    set: (v: number) => {
      fraction = v;
      poseRoot();
    },
  });

  const set = (next: FlakeState): void => {
    state = next;
    onState();
  };

  function run(opening: boolean): void {
    const total = opening ? 1400 : 1150;
    // The state flips when the last of the 13 tweens reports it is done, whatever the frame rate.
    let pending = COPIES + 1;
    const done = (): void => {
      if (--pending > 0) return;
      if (opening) {
        set('open');
      } else {
        root.visible = false;
        live.group.visible = true;
        wedge.group.visible = true;
        set('folded');
      }
    };
    big.hinges.forEach((hinge, k) => {
      const n = ring(k);
      const delay = opening ? n * 90 : (COPIES / 2 - n) * 60;
      const angle = place(k);
      const hide = k % 2 === 1 ? 0 : 1;
      // Created at its turn: Item#tween stops listening to frames when its tween isn't running yet.
      stage.after(delay, () =>
        hinge
          .tween(
            opening ? { rotation: 0, opacity: hide } : { rotation: angle, opacity: 1 },
            opening ? { rotation: angle, opacity: 1 } : { rotation: 0, opacity: hide },
            { duration: 760, easing: 'easeInOutCubic' },
          )
          .then(done),
      );
    });
    root.tween({ fraction: opening ? 0 : 1 }, { fraction: opening ? 1 : 0 }, { duration: total, easing: 'easeInOutCubic' }).then(done);
  }

  return {
    get state() {
      return state;
    },
    setShape(item) {
      definition = makeDefinition(item);
      for (const sym of [...big.syms, ...live.syms]) sym.definition = definition;
    },
    layout(l) {
      current = l;
      placeAt(wedge.group, l.wedge, -90);
      poseLive();
      poseRoot();
    },
    unfold() {
      if (state !== 'folded') return;
      set('unfolding');
      spinAngle = 0;
      foldedAngle = -90;
      fraction = 0;
      poseRoot();
      big.hinges.forEach((h, k) => {
        h.rotation = 0;
        h.opacity = k % 2 ? 0 : 1;
      });
      root.visible = true;
      live.group.visible = false;
      wedge.group.visible = false;
      run(true);
    },
    fold() {
      if (state !== 'open') return;
      set('folding');
      // Take the short way back to the folded angle.
      spinAngle = ((((spinAngle + 180) % 360) + 360) % 360) - 180;
      foldedAngle = spinAngle > 90 ? 270 : -90;
      run(false);
    },
    spin(seconds) {
      if (state === 'open') {
        spinAngle += seconds * 7;
        poseRoot();
      } else if (state === 'folded') {
        liveAngle += seconds * 5;
        poseLive();
      }
    },
    exportSvg(color) {
      const copies = Array.from({ length: COPIES }, (_, k) => {
        const copy = wedge.item.clone({ insert: false });
        copy.shadowColor = null;
        if (k % 2) copy.scale(1, -1, origin);
        copy.rotate(k * STEP, origin);
        return copy;
      });
      let joined: paper.PathItem = copies[0]!;
      for (const next of copies.slice(1)) {
        const merged = combine('unite', joined, next);
        joined.remove();
        next.remove();
        joined = merged;
      }
      joined.fillColor = new paper.Color(color);
      joined.strokeColor = new paper.Color('#1b3f66');
      joined.strokeWidth = 1;
      joined.shadowColor = null;
      const svg = joined.exportSVG({ asString: true, precision: 2 }) as string;
      joined.remove();
      return svg;
    },
  };
}
