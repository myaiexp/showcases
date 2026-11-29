// Scripted pointer for cards: posts state-machine pointer events, shown as a dot
//
// Cards have no pointer input, so a state machine's PointerEnter/Move/Down/Up/Click/Exit
// interactions never fire there by themselves. The ghost posts them through the player's own
// `stateMachinePost*Event(x, y)` methods, in canvas pixels, and draws a dot where it "is".
// Positions are fractions of the animation ([0, 0] its top-left, [1, 1] its bottom-right),
// mapped through the default `contain` fit and the player's `layout.align`, so one script hits
// the same layer in a 280×200 card and a full view. A player without `animationSize()` (the
// worker's is async) gets fractions of the canvas instead.

/** The posting half of DotLottie and DotLottieWorker. */
export interface GhostTarget {
  stateMachinePostPointerEnterEvent(x: number, y: number): unknown;
  stateMachinePostPointerExitEvent(x: number, y: number): unknown;
  stateMachinePostPointerMoveEvent(x: number, y: number): unknown;
  stateMachinePostPointerDownEvent(x: number, y: number): unknown;
  stateMachinePostPointerUpEvent(x: number, y: number): unknown;
  stateMachinePostClickEvent(x: number, y: number): unknown;
  animationSize?(): { width: number; height: number } | Promise<unknown>;
  readonly layout?: { align?: number[] } | undefined;
}

export type Spot = readonly [number, number];

export interface Ghost {
  /** Glides to `to` over `ms`, posting PointerEnter on arrival from outside, then PointerMove. */
  move(to: Spot, ms?: number): Promise<void>;
  /** Moves to `at`, then posts PointerDown, PointerUp and Click there. */
  click(at: Spot, ms?: number): Promise<void>;
  /** Moves to `at` and holds the button down for `hold` ms. */
  press(at: Spot, hold?: number, ms?: number): Promise<void>;
  /** Glides off the right edge and posts PointerExit. */
  leave(ms?: number): Promise<void>;
}

export function createGhost(
  target: GhostTarget,
  canvas: HTMLCanvasElement,
  frame: HTMLElement,
  alive: () => boolean,
  onDispose: (fn: () => void) => void,
): Ghost {
  const dot = document.createElement('div');
  dot.style.cssText = `position:absolute;left:0;top:0;width:14px;height:14px;margin:-7px 0 0 -7px;
    border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 0 0 3px rgba(0,0,0,.35);
    pointer-events:none;transition:transform .12s;opacity:0;z-index:2`;
  frame.append(dot);
  onDispose(() => dot.remove());

  // `pos` is in canvas fractions; Spots come in animation fractions.
  let pos: [number, number] = [1.15, 0.5];
  let inside = false;
  const toCanvas = ([fx, fy]: Spot): [number, number] => {
    const size = target.animationSize?.();
    // Before `load` the size is 0×0: fall back to canvas fractions rather than NaN.
    if (!size || size instanceof Promise || !size.width || !size.height || !canvas.width || !canvas.height) return [fx, fy];
    const scale = Math.min(canvas.width / size.width, canvas.height / size.height);
    const w = size.width * scale;
    const h = size.height * scale;
    const [ax = 0.5, ay = 0.5] = target.layout?.align ?? [];
    const x0 = (canvas.width - w) * ax;
    const y0 = (canvas.height - h) * ay;
    return [(x0 + fx * w) / canvas.width, (y0 + fy * h) / canvas.height];
  };
  // Canvas pixels (the player's pointer handlers scale client coordinates the same way).
  const px = ([fx, fy]: Spot): [number, number] => [fx * canvas.width, fy * canvas.height];
  const show = (): void => {
    const left = canvas.offsetLeft + pos[0] * canvas.clientWidth;
    const top = canvas.offsetTop + pos[1] * canvas.clientHeight;
    dot.style.left = `${left}px`;
    dot.style.top = `${top}px`;
  };
  const post = (fn: (x: number, y: number) => unknown, at: Spot = pos): void => {
    if (!alive()) return;
    const [x, y] = px(at);
    try {
      void fn.call(target, x, y);
    } catch (err) {
      console.error('dotlottie ghost post failed', err);
    }
  };
  const frameWait = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));
  const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

  /** Glides to `to` (canvas fractions), posting enter/exit at the edges and moves inside. */
  const glide = async (to: [number, number], ms: number): Promise<void> => {
    dot.style.opacity = '1';
    const from = pos;
    const start = performance.now();
    for (;;) {
      if (!alive()) return;
      const t = Math.min(1, (performance.now() - start) / ms);
      const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      pos = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e];
      show();
      const within = pos[0] >= 0 && pos[0] <= 1 && pos[1] >= 0 && pos[1] <= 1;
      if (within && !inside) post(target.stateMachinePostPointerEnterEvent);
      if (!within && inside) post(target.stateMachinePostPointerExitEvent);
      inside = within;
      if (within) post(target.stateMachinePostPointerMoveEvent);
      if (t >= 1) return;
      await frameWait();
    }
  };

  const ghost: Ghost = {
    move: (spot, ms = 500) => glide(toCanvas(spot), ms),
    async click(at, ms) {
      await ghost.move(at, ms);
      dot.style.transform = 'scale(0.7)';
      post(target.stateMachinePostPointerDownEvent);
      await sleep(110);
      dot.style.transform = '';
      post(target.stateMachinePostPointerUpEvent);
      post(target.stateMachinePostClickEvent);
    },
    async press(at, hold = 600, ms) {
      await ghost.move(at, ms);
      dot.style.transform = 'scale(0.7)';
      post(target.stateMachinePostPointerDownEvent);
      await sleep(hold);
      dot.style.transform = '';
      post(target.stateMachinePostPointerUpEvent);
    },
    async leave(ms = 450) {
      await glide([1.15, pos[1]], ms);
      dot.style.opacity = '0';
    },
  };
  return ghost;
}
