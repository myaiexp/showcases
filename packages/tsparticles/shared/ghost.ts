// Stand-in pointer for cards: moves, clicks and wanders over the particles canvas
//
// Cards have pointer-events: none, so hover and click modes get their input from here. The
// interactivity plugin listens on the canvas (`detectsOn: "canvas"`, the default) or on its
// parent (`"parent"`), and sets the canvas to pointer-events: none in the second case, so the
// ghost sends to whichever one listens. Events do not bubble, so no other card hears them.
// Coordinates are CSS px inside the scene.

export interface Point {
  x: number;
  y: number;
}

export interface Ghost {
  /** Moves the dot to (x, y) and sends a pointermove there. */
  move(x: number, y: number): void;
  /** Moves there, then sends pointerdown, pointerup and click (onClick modes fire on pointerup). */
  click(x: number, y: number): void;
  /**
   * Presses at `from`, moves to `to` over `ms` and releases there (drag, cannon and pop modes
   * need a held press). Resolves after the release.
   */
  drag(from: Point, to: Point, ms?: number): Promise<void>;
  /** Sends pointerleave (hover modes end) and hides the dot. */
  leave(): void;
  /**
   * Moves along a slow looping path across the scene every frame until the returned cancel
   * runs or the stage is disposed. `speed` scales the pace (default 1).
   */
  wander(speed?: number): () => void;
}

export function createGhost(
  scene: HTMLElement,
  frame: (fn: (t: number) => void) => () => void,
): Ghost {
  let dot: HTMLDivElement | null = null;

  const place = (x: number, y: number): HTMLDivElement => {
    if (!dot) {
      dot = document.createElement('div');
      dot.style.cssText = `position:absolute;left:0;top:0;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;
        border:2px solid rgb(255 255 255 / 0.8);background:rgb(255 255 255 / 0.15);pointer-events:none;z-index:4`;
      scene.append(dot);
    }
    dot.style.display = 'block';
    dot.style.transform = `translate(${x}px, ${y}px)`;
    return dot;
  };

  const target = (): HTMLElement => {
    const canvas = scene.querySelector('canvas');
    return canvas && canvas.style.pointerEvents !== 'none' ? canvas : scene;
  };

  const send = (type: string, x: number, y: number, Ctor: typeof MouseEvent = PointerEvent): void => {
    const r = scene.getBoundingClientRect();
    const init: PointerEventInit = {
      clientX: r.left + x,
      clientY: r.top + y,
      view: window,
      bubbles: false,
      cancelable: true,
      pointerType: 'mouse',
      isPrimary: true,
    };
    target().dispatchEvent(new Ctor(type, init));
  };

  const ghost: Ghost = {
    move(x, y) {
      place(x, y);
      send('pointermove', x, y);
    },
    click(x, y) {
      ghost.move(x, y);
      place(x, y).animate([{ scale: '1' }, { scale: '1.9', opacity: '0.4' }, { scale: '1', opacity: '1' }], {
        duration: 320,
      });
      send('pointerdown', x, y);
      send('pointerup', x, y);
      send('click', x, y, MouseEvent);
    },
    drag(from, to, ms = 1200) {
      ghost.move(from.x, from.y);
      send('pointerdown', from.x, from.y);
      const start = performance.now();
      return new Promise<void>((resolve) => {
        const stop = frame((t) => {
          const k = Math.min(1, (t - start) / ms);
          ghost.move(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k);
          if (k < 1) return;
          stop();
          send('pointerup', to.x, to.y);
          resolve();
        });
      });
    },
    leave() {
      send('pointerleave', -1, -1);
      if (dot) dot.style.display = 'none';
    },
    wander(speed = 1) {
      const start = performance.now();
      return frame((t) => {
        const s = ((t - start) / 1000) * speed;
        const w = scene.clientWidth;
        const h = scene.clientHeight;
        ghost.move(w / 2 + Math.sin(s * 0.9) * w * 0.34, h / 2 + Math.sin(s * 1.7 + 0.6) * h * 0.3);
      });
    },
  };
  return ghost;
}
