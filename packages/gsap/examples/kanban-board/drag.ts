// Kanban Board: a Draggable per card, with a velocity tilt (quickTo), a slot marker under the pointer, and the drop
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import type { Live } from "../../shared/live.ts";
import type { Board } from "./board.ts";
import type { ColId } from "./data.ts";

gsap.registerPlugin(Draggable, InertiaPlugin);

interface Target {
  col: ColId;
  before: HTMLElement | null;
  /** True when the pointer is over a column tab rather than a column. */
  tab: boolean;
}

export interface Dragger {
  destroy(): void;
}

interface Opts {
  board: Board;
  live: Live;
}

export function createDragger({ board, live }: Opts): Dragger {
  const { shell } = board;
  const drags = new Map<HTMLElement, Draggable>();

  let dragging: HTMLElement | null = null;
  let tilt: gsap.QuickToFunc | null = null;
  let target: Target | null = null;
  let current: Draggable | null = null;

  /** Rotates the card toward the sign of its horizontal speed. */
  const lean = (): void => {
    if (!dragging || !tilt) return;
    const v = InertiaPlugin.getVelocity(dragging, "x");
    tilt(gsap.utils.clamp(-14, 14, v / 55));
  };

  /** The pointer in client pixels, from the event Draggable last saw (mouse, pen or touch). */
  const pointer = (d: Draggable): { x: number; y: number } => {
    const ev = d.pointerEvent as
      | (Event & {
          clientX?: number;
          clientY?: number;
          touches?: TouchList;
          changedTouches?: TouchList;
        })
      | undefined;
    const t = ev?.touches?.[0] ?? ev?.changedTouches?.[0] ?? ev;
    if (t && typeof t.clientX === "number" && typeof t.clientY === "number")
      return { x: t.clientX, y: t.clientY };
    return { x: d.pointerX - window.scrollX, y: d.pointerY - window.scrollY };
  };

  /** Where the pointer says the card would land: a tab, a column, and the card it goes before. */
  const aim = (d: Draggable, card: HTMLElement): Target | null => {
    const p = pointer(d);
    if (board.isNarrow()) {
      // The tab strip is a drop zone on its own: over a tab, or anywhere in the strip's band, picks the nearest tab
      const strip = shell.tabsEl.getBoundingClientRect();
      if (p.y < strip.bottom + 6 && p.y > strip.top - 40) {
        let best: ColId | null = null;
        let gap = Infinity;
        for (const [id, t] of shell.tabs) {
          const r = t.el.getBoundingClientRect();
          const away =
            p.x < r.left ? r.left - p.x : p.x > r.right ? p.x - r.right : 0;
          if (away < gap) [best, gap] = [id, away];
        }
        if (best) return { col: best, before: null, tab: true };
      }
    }
    const probe = {
      pageX: p.x + window.scrollX,
      pageY: p.y + window.scrollY,
    } as unknown as Draggable.TestObject;
    let col: ColId | null = null;
    if (board.isNarrow()) col = board.active();
    else
      for (const [id, c] of shell.cols)
        if (Draggable.hitTest(probe, c.el)) col = id;
    if (!col) return target;
    const midY = (c: HTMLElement): number => {
      const r = c.getBoundingClientRect();
      return r.top + r.height / 2;
    };
    const before = board.visible(col).find((c) => c !== card && midY(c) > p.y);
    return { col, before: before ?? null, tab: false };
  };

  const track = (d: Draggable, card: HTMLElement): void => {
    target = aim(d, card);
    board.hotTab(target?.tab ? target.col : null);
    if (!target || target.tab) board.hideSlot();
    else board.showSlot(target.col, target.before, card);
  };

  const attach = (card: HTMLElement): void => {
    // Made outside the context: a context would keep the Draggable and its tweens for good, and cards come and go.
    // They live in `drags` and are killed on delete and in destroy().
    const [d] = Draggable.create(card, {
      type: "x,y",
      zIndexBoost: true,
      minimumMovement: 6,
      dragClickables: false,
      onPress(this: Draggable, e: Event & { pointerType?: string }) {
        // Mouse and pen grab the whole card; a finger only by the grip, so the rest of the card scrolls the board
        const touch = e.pointerType === "touch" || e.type.startsWith("touch");
        if (touch && !(e.target as Element | null)?.closest(".kb-grip"))
          this.endDrag(e);
      },
      onDragStart(this: Draggable) {
        board.settle();
        dragging = card;
        current = this;
        card.classList.add("is-drag");
        shell.slot.style.zIndex = String(Draggable.zIndex + 1);
        InertiaPlugin.track(card, "x");
        // quickTo is made per drag, outside the context, and dies at the drop
        tilt = gsap.quickTo(card, "rotation", {
          duration: 0.5,
          ease: "power3.out",
        });
        live.add(tilt.tween);
        live.add(
          gsap.to(card, { scale: 1.05, duration: 0.2, ease: "power2.out" }),
        );
        gsap.ticker.add(lean);
        track(this, card);
      },
      onDrag(this: Draggable) {
        track(this, card);
      },
      onRelease(this: Draggable) {
        if (dragging !== card) return;
        gsap.ticker.remove(lean);
        InertiaPlugin.untrack(card, "x");
        tilt?.tween.kill();
        gsap.killTweensOf(card, "scale");
        const t = target;
        dragging = null;
        current = null;
        tilt = null;
        target = null;
        card.classList.remove("is-drag");
        board.hideSlot();
        board.hotTab(null);
        if (!t)
          board.drop(
            card,
            board.colOf(card),
            card.nextElementSibling as HTMLElement | null,
          );
        else if (t.tab) board.dropOnTab(card, t.col);
        else board.drop(card, t.col, t.before);
      },
    });
    // Draggable puts touch-action: none on the whole card; hand scrolling back except on the grip (see card.css)
    card.style.touchAction = "pan-y";
    if (d) drags.set(card, d);
  };

  board.hooks.create = attach;
  board.hooks.reset = (card) => drags.get(card)?.update();
  board.hooks.remove = (card) => {
    const d = drags.get(card);
    if (!d) return;
    d.kill();
    drags.delete(card);
  };
  for (const c of board.cards()) attach(c);

  return {
    destroy() {
      gsap.ticker.remove(lean);
      if (dragging) InertiaPlugin.untrack(dragging, "x");
      tilt?.tween.kill();
      dragging = null;
      current = null;
      for (const d of drags.values()) d.kill();
      drags.clear();
    },
  };
}
