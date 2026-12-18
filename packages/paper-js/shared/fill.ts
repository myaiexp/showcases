// Showcase stage sizing: a frame that fills the mount element as it resizes

/** Size used until the mount element has been laid out (the dev cards page's showcase box). */
const FALLBACK = { width: 560, height: 320 } as const;

export interface FillFrame {
  frame: HTMLDivElement;
  width: number;
  height: number;
  /** Starts watching `el`; `onChange` gets each new non-zero size that differs from the last. */
  observe(onChange: (width: number, height: number) => void): void;
  /** Stops watching and gives `el` back its own `position`. */
  release(): void;
}

/**
 * In the full view the mount element has only a min-height, so a frame in normal flow would set
 * its height and could never shrink. The frame is taken out of flow (absolute, inset 0) inside
 * `el`, which makes `el` alone decide the size.
 */
export function createFillFrame(el: HTMLElement, background: string): FillFrame {
  const position = el.style.position;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';

  const sized = (w: number, h: number): [number, number] =>
    w > 0 && h > 0 ? [Math.floor(w), Math.floor(h)] : [FALLBACK.width, FALLBACK.height];
  const [width, height] = sized(el.clientWidth, el.clientHeight);

  const frame = document.createElement('div');
  frame.style.cssText = `position:absolute;inset:0;overflow:hidden;background:${background}`;
  el.append(frame);

  let observer: ResizeObserver | null = null;
  const fill: FillFrame = {
    frame,
    width,
    height,
    observe(onChange) {
      if (typeof ResizeObserver === 'undefined') return;
      observer = new ResizeObserver(() => {
        const w = Math.floor(el.clientWidth);
        const h = Math.floor(el.clientHeight);
        // A hidden or detached card reports 0; the first call after observe() repeats the size.
        if (w <= 0 || h <= 0 || (w === fill.width && h === fill.height)) return;
        fill.width = w;
        fill.height = h;
        onChange(w, h);
      });
      observer.observe(el);
    },
    release() {
      observer?.disconnect();
      observer = null;
      el.style.position = position;
    },
  };
  return fill;
}
