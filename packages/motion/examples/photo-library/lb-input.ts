// The lightbox's gestures: pinch to zoom, drag to pan, page or dismiss, all in one motion scope
import { drag, pinch, type scopeMotion } from 'motion';
import type { Live } from '../../shared/live.ts';
import { PHOTOS } from './data.ts';
import { dismissFromRelease, pageFromRelease, panLimit } from './layout.ts';
import type { Values } from './lb-values.ts';

const REST = { type: 'spring', visualDuration: 0.35, bounce: 0.2 } as const;

export interface InputDeps {
  scope: ReturnType<typeof scopeMotion>;
  live: Live;
  v: Values;
  cur: HTMLElement;
  isOpen(): boolean;
  index(): number;
  /** The shown photo's box and the stage's height, for pan limits and the dismiss distance. */
  heroSize(): { w: number; h: number };
  stageH(): number;
  goTo(delta: -1 | 1, velocity?: number): void;
  closeNow(): void;
  /** A new touch takes the photo: forget any page in flight. */
  grab(): void;
}

/** Binds pinch and drag to `cur`. Returns the cleanup that removes the drag. */
export function bindGestures(d: InputDeps): VoidFunction {
  const { v, live } = d;
  let stopDrag: VoidFunction | undefined;
  let axis: 'x' | 'y' | null = null;
  let armedZoomed: boolean | undefined;

  const rest = (): void => {
    live.slot('lb:x').animate(v.gx, 0, REST);
    live.slot('lb:y').animate(v.gy, 0, REST);
  };
  const limits = (): { lx: number; ly: number } => {
    const s = d.heroSize();
    return { lx: panLimit(s.w, v.stageW.get(), v.gs.get()), ly: panLimit(s.h, d.stageH(), v.gs.get()) };
  };

  // Drag options are fixed when drag() runs, so the drag is re-armed when the zoom changes.
  const arm = (): void => {
    const zoomed = v.zoomed();
    // Each drag() adds a cleanup to the scope, so only re-arm when the mode changed.
    if (zoomed === armedZoomed) return;
    armedZoomed = zoomed;
    stopDrag?.();
    const { lx, ly } = zoomed ? limits() : { lx: 0, ly: 0 };
    const onStart = (): void => {
      d.grab();
      v.gx.stop();
      v.gy.stop();
      axis = null;
    };
    d.scope.run(() => {
      stopDrag = drag(
        d.cur,
        zoomed
          ? // Zoomed: pan inside the photo's edges, with a little give past them.
            { momentum: false, constraints: { left: -lx, right: lx, top: -ly, bottom: ly }, elastic: 0.2, onStart }
          : // At 1x the first direction wins: sideways pages, downwards dismisses.
            {
              momentum: false,
              directionLock: true,
              onDirectionLock: (a) => (axis = a),
              onStart,
              onEnd: (_e, info) => {
                const a = axis;
                axis = null;
                if (a === 'x') {
                  const delta = pageFromRelease(info.offset.x, info.velocity.x, v.stageW.get(), d.index(), PHOTOS.length);
                  if (delta) return d.goTo(delta, info.velocity.x);
                } else if (a === 'y' && dismissFromRelease(info.offset.y, info.velocity.y, d.stageH())) {
                  return d.closeNow();
                }
                rest();
              },
            },
      );
    });
  };

  // After a pinch: below the zoom threshold go back to 1x centred, otherwise stay inside the edges.
  const settle = (): void => {
    if (!d.isOpen()) return;
    if (!v.zoomed()) {
      live.slot('lb:zoom').animate(v.gs, 1, REST);
      rest();
    } else {
      const { lx, ly } = limits();
      live.slot('lb:x').animate(v.gx, Math.max(-lx, Math.min(lx, v.gx.get())), REST);
      live.slot('lb:y').animate(v.gy, Math.max(-ly, Math.min(ly, v.gy.get())), REST);
    }
    arm();
  };

  d.scope.run(() => {
    pinch(d.cur, () => ({ onComplete: settle }), { scale: { min: 1, max: 4 }, rotate: false, elastic: 0.25 });
  });
  arm();
  return () => stopDrag?.();
}
