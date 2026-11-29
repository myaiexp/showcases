// Pointer input: the real mouse in full views, a scripted path in cards
//
// Coordinates are in the node's own CSS pixels (the size the renderer was created at), even when
// the stage has scaled the node down to fit.

export interface Pointer {
  x: number;
  y: number;
  /** Whether the pointer is over the node (always true in cards). */
  inside: boolean;
  /** Whether a button is held. */
  down: boolean;
}

/** The node's size in its own CSS pixels (a renderer sets style width/height). */
export function nodeSize(node: HTMLElement | SVGElement): { w: number; h: number } {
  const w = parseFloat(node.style.width) || Number(node.getAttribute('width')) || node.getBoundingClientRect().width;
  const h = parseFloat(node.style.height) || Number(node.getAttribute('height')) || node.getBoundingClientRect().height;
  return { w, h };
}

/** Converts a client point to the node's own coordinates. */
export function toNode(node: HTMLElement | SVGElement, clientX: number, clientY: number): [number, number] {
  const rect = node.getBoundingClientRect();
  const { w, h } = nodeSize(node);
  return [((clientX - rect.left) * w) / (rect.width || 1), ((clientY - rect.top) * h) / (rect.height || 1)];
}

/**
 * A live pointer over `node`. Full view: follows the mouse (and touch). Card: drifts along a
 * Lissajous curve and holds the button down part of the time; `tick(t)` moves it.
 */
export function trackPointer(
  node: HTMLElement | SVGElement,
  preview: boolean,
  onDispose: (fn: () => void) => void,
): Pointer & { tick(t: number): void } {
  const p = {
    x: 0,
    y: 0,
    inside: preview,
    down: false,
    tick(t: number) {
      if (!preview) return;
      const { w, h } = nodeSize(node);
      p.x = w * (0.5 + 0.36 * Math.sin(t * 0.83));
      p.y = h * (0.5 + 0.34 * Math.sin(t * 1.31 + 0.6));
      p.down = Math.sin(t * 0.6) > 0.55;
    },
  };
  if (preview) {
    p.tick(0);
    return p;
  }
  const move = (e: PointerEvent): void => {
    [p.x, p.y] = toNode(node, e.clientX, e.clientY);
    p.inside = true;
  };
  const down = (e: PointerEvent): void => {
    move(e);
    p.down = true;
  };
  const up = (): void => {
    p.down = false;
  };
  const leave = (): void => {
    p.inside = false;
    p.down = false;
  };
  const el = node as HTMLElement;
  el.style.touchAction = 'none';
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerleave', leave);
  window.addEventListener('pointerup', up);
  onDispose(() => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointerleave', leave);
    window.removeEventListener('pointerup', up);
  });
  return p;
}
