// Playing input: the key strip under any number of fingers, sliding included, and the computer keys
import { KEY_CHARS, Fingers, keyAt, type Voice } from './keys.ts';

export interface Play {
  fingers: Fingers;
  /** Lifts everything that is held. */
  release(): void;
}

export interface PlayOpts {
  strip: HTMLElement;
  root: HTMLElement;
  signal: AbortSignal;
  /** The octave shift is applied by the caller; `key` is 0..12. */
  voice(v: Voice): void;
  pressed(): void;
  touch(): void;
}

export function attachPlaying(o: PlayOpts): Play {
  const fingers = new Fingers();
  const opts = { signal: o.signal };
  const at = (e: PointerEvent): number => {
    const r = o.strip.getBoundingClientRect();
    return keyAt((e.clientX - r.left) / Math.max(1, r.width), (e.clientY - r.top) / Math.max(1, r.height));
  };
  const apply = (v: Voice): void => {
    o.voice(v);
    o.pressed();
  };

  o.strip.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    o.touch();
    o.root.focus({ preventScroll: true });
    try {
      o.strip.setPointerCapture(e.pointerId);
    } catch {
      /* a pointer that already ended cannot be captured */
    }
    apply(fingers.down(e.pointerId, at(e)));
  }, opts);
  o.strip.addEventListener('pointermove', (e) => apply(fingers.move(e.pointerId, at(e))), opts);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    o.strip.addEventListener(type, (e) => apply(fingers.up(e.pointerId)), opts);
  }

  const down = new Set<number>();
  o.root.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const k = KEY_CHARS.indexOf(e.key.toLowerCase());
    if (k < 0 || (e.target as HTMLElement).tagName === 'INPUT') return;
    o.touch();
    down.add(k);
    apply(fingers.down(1000 + k, k));
  }, opts);
  o.root.addEventListener('keyup', (e) => {
    const k = KEY_CHARS.indexOf(e.key.toLowerCase());
    if (k >= 0 && down.delete(k)) apply(fingers.up(1000 + k));
  }, opts);
  o.root.addEventListener('blur', () => {
    for (const k of down) fingers.up(1000 + k);
    down.clear();
    apply(fingers.clear());
  }, opts);

  return { fingers, release: () => apply(fingers.clear()) };
}
