// Life Score painting: drag across the grid to switch cells on (or off, if the first cell was on)
export interface PaintHandlers {
  /** Cell index under a CSS-pixel point relative to the stage, or -1. */
  cellAt(px: number, py: number): number;
  cellSize(): number;
  isOn(i: number): boolean;
  set(i: number, v: number): void;
  down(): void;
  interact(): void;
}

/** One pointer paints at a time; the path is sampled every half cell so a fast finger leaves no gaps. */
export function attachPaint(stage: HTMLElement, signal: AbortSignal, h: PaintHandlers): void {
  let owner = -1;
  let value = 1;
  let lx = 0;
  let ly = 0;
  const opts = { signal };

  const local = (e: PointerEvent): [number, number] => {
    const r = stage.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const paintAt = (x: number, y: number): void => {
    const i = h.cellAt(x, y);
    if (i >= 0 && h.isOn(i) !== (value === 1)) h.set(i, value);
  };
  const end = (e: PointerEvent): void => {
    if (e.pointerId === owner) owner = -1;
  };

  stage.addEventListener(
    'pointerdown',
    (e) => {
      if (owner !== -1 || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      h.interact();
      h.down();
      const [x, y] = local(e);
      const i = h.cellAt(x, y);
      if (i < 0) return;
      owner = e.pointerId;
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // A pointer that already ended cannot be captured; pointerup below frees the owner.
      }
      value = h.isOn(i) ? 0 : 1;
      lx = x;
      ly = y;
      h.set(i, value);
    },
    opts,
  );
  stage.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerId !== owner) return;
      const [x, y] = local(e);
      const dist = Math.hypot(x - lx, y - ly);
      const n = Math.max(1, Math.ceil(dist / (h.cellSize() / 2)));
      for (let k = 1; k <= n; k++) paintAt(lx + ((x - lx) * k) / n, ly + ((y - ly) * k) / n);
      lx = x;
      ly = y;
    },
    opts,
  );
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) stage.addEventListener(type, end, opts);
}
