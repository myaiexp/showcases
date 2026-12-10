// Stand-in pointer for cards: real mouse events on a Phaser canvas, in game pixels
//
// Cards have pointer-events: none, so an example that reacts to the pointer gets its input from
// here. Phaser's MouseManager listens for mouse events on the canvas and maps clientX/Y through
// the canvas bounds, so the ghost sends real MouseEvents there. They do not bubble, so neither
// the page nor another card hears them. Coordinates are game pixels (0..config width/height).
import type * as Phaser from 'phaser';
import type { Lifecycle } from '@/stage/lifecycle.ts';

export interface Point {
  x: number;
  y: number;
}

export interface Ghost {
  /** Moves the dot to (x, y) and sends a mousemove there. */
  move(x: number, y: number): void;
  /** Presses at (x, y): mousemove then mousedown. */
  down(x: number, y: number): void;
  /** Releases at (x, y). */
  up(x: number, y: number): void;
  /** Moves there, presses and releases. */
  click(x: number, y: number): void;
  /** Presses at `from`, moves to `to` over `ms` and releases there. Resolves after the release. */
  drag(from: Point, to: Point, ms?: number): Promise<void>;
  /** Hides the dot. */
  hide(): void;
}

export function createGhost(scene: HTMLElement, game: Phaser.Game, life: Lifecycle): Ghost {
  let dot: HTMLDivElement | null = null;
  let held = false;

  const client = (x: number, y: number): Point => {
    const r = game.canvas.getBoundingClientRect();
    return { x: r.left + (x * r.width) / game.scale.width, y: r.top + (y * r.height) / game.scale.height };
  };

  const place = (x: number, y: number): void => {
    if (!dot) {
      dot = document.createElement('div');
      dot.style.cssText = `position:absolute;left:0;top:0;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;
        border:2px solid rgb(255 255 255 / 0.85);background:rgb(255 255 255 / 0.15);pointer-events:none;z-index:4`;
      scene.append(dot);
    }
    const c = client(x, y);
    const s = scene.getBoundingClientRect();
    dot.style.display = 'block';
    dot.style.background = held ? 'rgb(255 255 255 / 0.6)' : 'rgb(255 255 255 / 0.15)';
    dot.style.transform = `translate(${c.x - s.left}px, ${c.y - s.top}px)`;
  };

  const send = (type: string, x: number, y: number): void => {
    if (life.disposed || !game.canvas) return;
    const c = client(x, y);
    game.canvas.dispatchEvent(
      new MouseEvent(type, {
        clientX: c.x,
        clientY: c.y,
        screenX: c.x,
        screenY: c.y,
        button: 0,
        buttons: held ? 1 : 0,
        view: window,
        bubbles: false,
        cancelable: true,
      }),
    );
  };

  const ghost: Ghost = {
    move(x, y) {
      place(x, y);
      send('mousemove', x, y);
    },
    down(x, y) {
      ghost.move(x, y);
      held = true;
      place(x, y);
      send('mousedown', x, y);
    },
    up(x, y) {
      held = false;
      place(x, y);
      send('mouseup', x, y);
    },
    click(x, y) {
      ghost.down(x, y);
      ghost.up(x, y);
    },
    async drag(from, to, ms = 700) {
      ghost.down(from.x, from.y);
      const steps = Math.max(2, Math.round(ms / 33));
      for (let i = 1; i <= steps; i++) {
        await life.wait(ms / steps);
        const k = i / steps;
        ghost.move(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k);
      }
      ghost.up(to.x, to.y);
    },
    hide() {
      if (dot) dot.style.display = 'none';
    },
  };
  return ghost;
}
