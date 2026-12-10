// WASD / arrow-key and space state for the character examples (full view only)
import type { Stage } from './stage.ts';

export interface Keys {
  /** -1 (A or left) to +1 (D or right). */
  x: number;
  /** -1 (S or down) to +1 (W or up): forward is +1. */
  z: number;
  /** True while space is held. */
  jump: boolean;
  /** True while shift is held. */
  crouch: boolean;
  /** True once any key has been used. */
  used: boolean;
}

/** Tracks the keys on `window`, removed when the stage is disposed. Does nothing in a card. */
export function trackKeys(stage: Stage): Keys {
  const down = new Set<string>();
  const keys: Keys = {
    get x() {
      return (down.has('d') || down.has('arrowright') ? 1 : 0) - (down.has('a') || down.has('arrowleft') ? 1 : 0);
    },
    get z() {
      return (down.has('w') || down.has('arrowup') ? 1 : 0) - (down.has('s') || down.has('arrowdown') ? 1 : 0);
    },
    get jump() {
      return down.has(' ');
    },
    get crouch() {
      return down.has('shift') || down.has('c');
    },
    used: false,
  } as Keys;
  if (stage.preview) return keys;
  const handled = new Set(['w', 'a', 's', 'd', 'c', ' ', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);
  window.addEventListener(
    'keydown',
    (e) => {
      const k = e.key.toLowerCase();
      if (!handled.has(k)) return;
      down.add(k);
      keys.used = true;
      e.preventDefault();
    },
    { signal: stage.signal },
  );
  window.addEventListener('keyup', (e) => down.delete(e.key.toLowerCase()), { signal: stage.signal });
  window.addEventListener('blur', () => down.clear(), { signal: stage.signal });
  return keys;
}
