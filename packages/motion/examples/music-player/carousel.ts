// Cover carousel: previous, current and next covers; drag sideways to page, down to pull the panel closed
import { drag, type scopeMotion } from 'motion';
import type { Live } from '../../shared/live.ts';
import { paintArt } from './covers.ts';
import type { Album } from './data.ts';
import { collapseFromRelease, pageFromRelease } from './logic.ts';
import type { PanelValues } from './panel-values.ts';

export const STAGE_HTML = `<div class="mp-slide mp-prev"><div class="mp-art mp-side"></div></div>
  <div class="mp-slide mp-cur"><div class="mp-dim"></div></div>
  <div class="mp-slide mp-next"><div class="mp-art mp-side"></div></div>`;

const REST = { type: 'spring', visualDuration: 0.35, bounce: 0.2 } as const;

export interface Carousel {
  /** Shows the covers beside the current one; undefined hides that side. */
  paint(prev: Album | undefined, next: Album | undefined): void;
  /** Slides to the neighbour `delta` away, then calls `onCommit(delta)`. */
  page(delta: -1 | 1, velocity?: number): void;
  /** (Re)creates the drag: down pulls the panel closed only where `canCollapse`. */
  arm(canCollapse: boolean): void;
  measure(): void;
  destroy(): void;
}

interface Deps {
  stage: HTMLElement;
  live: Live;
  scope: ReturnType<typeof scopeMotion>;
  v: PanelValues;
  preview: boolean;
  canPage(delta: -1 | 1): boolean;
  onCommit(delta: -1 | 1): void;
  onCollapse(): void;
}

export function createCarousel(d: Deps): Carousel {
  const { live, v, stage } = d;
  const cur = stage.querySelector<HTMLElement>('.mp-cur')!;
  const [prevArt, nextArt] = [...stage.querySelectorAll<HTMLElement>('.mp-side')] as [HTMLElement, HTMLElement];
  let stopDrag: VoidFunction | undefined;
  let paging = false;
  let token = 0;
  let axis: 'x' | 'y' | null = null;

  const rest = (): void => {
    live.slot('cr:x').animate(v.gx, 0, REST);
    live.slot('cr:y').animate(v.gy, 0, REST);
  };

  const page = (delta: -1 | 1, velocity = 0): void => {
    if (paging) return;
    if (!d.canPage(delta)) return rest();
    paging = true;
    const t = ++token;
    live.slot('cr:y').animate(v.gy, 0, REST);
    live
      .slot('cr:x')
      .animate(v.gx, -delta * v.seam(), { type: 'spring', bounce: 0, visualDuration: 0.4, velocity })
      .finished.then(() => {
        if (t !== token) return;
        paging = false;
        // The neighbour is now where the current cover was: swap them in the same task.
        v.gx.jump(0);
        d.onCommit(delta);
      });
  };

  const arm = (canCollapse: boolean): void => {
    stopDrag?.();
    if (d.preview) return;
    // Outside the scope: this drag is re-armed on resize, and every drag() made inside a scope adds a
    // cleanup the scope keeps until it ends. stopDrag (also called by destroy) tears it down instead.
    d.scope.ignore(() => {
      stopDrag = drag(cur, {
        // Where the panel can close, the first direction wins: sideways pages, downwards pulls.
        ...(canCollapse ? { directionLock: true, onDirectionLock: (a: 'x' | 'y') => (axis = a) } : { axis: 'x' as const }),
        momentum: false,
        x: v.gx,
        y: v.gy,
        onStart: () => {
          token++;
          paging = false;
          v.gx.stop();
          v.gy.stop();
          axis = canCollapse ? null : 'x';
        },
        onEnd: (_e, info) => {
          const a = axis;
          axis = null;
          if (a === 'x') {
            const delta = pageFromRelease(info.offset.x, info.velocity.x, v.stageW.get());
            if (delta) return page(delta, info.velocity.x);
          } else if (a === 'y' && collapseFromRelease(info.offset.y, info.velocity.y, stage.clientHeight)) {
            return d.onCollapse();
          }
          rest();
        },
      });
    });
  };

  const side = (el: HTMLElement, album: Album | undefined): void => {
    el.hidden = !album;
    if (album) paintArt(el, album);
  };

  return {
    paint: (prev, next) => {
      side(prevArt, prev);
      side(nextArt, next);
    },
    page,
    arm,
    measure: () => v.stageW.set(stage.clientWidth),
    destroy: () => stopDrag?.(),
  };
}
