// Input: hover or tap to ripple, drag to orbit (it settles back on release), arrow keys to change formation
export interface InputOptions {
  root: HTMLElement;
  surface: HTMLElement;
  signal: AbortSignal;
  count: number;
  onPoint: (clientX: number, clientY: number) => void;
  /** target orbit angles in radians; the caller smooths them */
  onOrbit: (yaw: number, pitch: number) => void;
  onStep: (dir: 1 | -1) => void;
  onJump: (index: number) => void;
}

const MAX_YAW = 0.9;
const MAX_PITCH = 0.45;

export function attachInput(o: InputOptions): void {
  const opt = { signal: o.signal };
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let yaw = 0;
  let pitch = 0;
  let lastRipple = 0;
  let rx = -999;
  let ry = -999;

  o.surface.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    try { o.surface.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
    o.root.focus({ preventScroll: true });
    o.onPoint(e.clientX, e.clientY);
  }, opt);

  o.surface.addEventListener('pointermove', (e) => {
    if (dragging) {
      yaw = Math.max(-MAX_YAW, Math.min(MAX_YAW, yaw - (e.clientX - lastX) * 0.006));
      if (e.pointerType !== 'touch') pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitch + (e.clientY - lastY) * 0.004));
      lastX = e.clientX;
      lastY = e.clientY;
      o.onOrbit(yaw, pitch);
      return;
    }
    // hover: a new ripple every 70ms and only after the pointer has travelled a little
    const now = performance.now();
    if (now - lastRipple < 70 || Math.hypot(e.clientX - rx, e.clientY - ry) < 18) return;
    lastRipple = now;
    rx = e.clientX;
    ry = e.clientY;
    o.onPoint(e.clientX, e.clientY);
  }, opt);

  const release = (): void => {
    if (!dragging) return;
    dragging = false;
    yaw = 0;
    pitch = 0;
    o.onOrbit(0, 0);
  };
  o.surface.addEventListener('pointerup', release, opt);
  o.surface.addEventListener('pointercancel', release, opt);

  o.root.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (step) {
      e.preventDefault();
      o.onStep(step);
    } else if (/^[1-9]$/.test(e.key) && Number(e.key) <= o.count) {
      o.onJump(Number(e.key) - 1);
    }
  }, opt);
}
