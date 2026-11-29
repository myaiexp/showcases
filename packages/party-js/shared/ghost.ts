// Stand-in pointer for cards: sends clicks and pointer moves to the scene
//
// Cards have pointer-events: none, so examples that answer clicks or pointer moves get them from
// here. Events go to the scene element only and do not bubble, so no other card hears them.
// Coordinates are scene-local CSS px; the events carry the matching clientX/clientY, so an
// example's own `event.pageX`/`event.pageY` code runs unchanged.

export interface Ghost {
  /** Moves the dot to (x, y), flashes it and sends a click there. */
  click(x: number, y: number): void;
  /** Moves the dot to (x, y) and sends a pointermove there. */
  move(x: number, y: number): void;
  /** Hides the dot. */
  hide(): void;
}

export function createGhost(scene: HTMLElement, frame: HTMLElement): Ghost {
  let dot: HTMLDivElement | null = null;

  const place = (x: number, y: number): HTMLDivElement => {
    if (!dot) {
      dot = document.createElement('div');
      dot.style.cssText = `position:absolute;left:0;top:0;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;
        border:2px solid rgb(255 255 255 / 0.85);background:rgb(255 255 255 / 0.2);pointer-events:none;z-index:4`;
      frame.append(dot);
    }
    dot.style.display = 'block';
    dot.style.transform = `translate(${x}px, ${y}px)`;
    return dot;
  };

  const init = (x: number, y: number): MouseEventInit => {
    const r = scene.getBoundingClientRect();
    return { clientX: r.left + x, clientY: r.top + y, view: window, bubbles: false, cancelable: true };
  };

  return {
    click(x, y) {
      place(x, y).animate([{ scale: '1' }, { scale: '1.8', opacity: '0.4' }, { scale: '1', opacity: '1' }], {
        duration: 300,
      });
      scene.dispatchEvent(new MouseEvent('click', init(x, y)));
    },
    move(x, y) {
      place(x, y);
      scene.dispatchEvent(new PointerEvent('pointermove', { ...init(x, y), pointerType: 'mouse', isPrimary: true }));
    },
    hide() {
      if (dot) dot.style.display = 'none';
    },
  };
}
