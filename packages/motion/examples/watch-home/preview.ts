// The card's script: one timer drifts the field, zooms the crown, opens an app and closes it
import type { Live } from '../../shared/live.ts';
import type { Field } from './field.ts';

export interface Actions {
  live: Live;
  f: Field;
  openApp(i: number): void;
  closeApp(): void;
  /** Glide the field to (ux, uy) bubble spacings from the centre. */
  drift(ux: number, uy: number): void;
  setZoom(z: number): void;
}

const LOOP = 36;

/** Runs the script at one step a second. Returns a cancel for `live.onDispose`. */
export function runPreview({ live, f, openApp, closeApp, drift, setZoom }: Actions): () => void {
  const steps: Record<number, () => void> = {
    0: () => drift(-1, 0.7),
    3: () => drift(0.9, -0.8),
    5: () => setZoom(1.4),
    7: () => setZoom(0.85),
    9: () => {
      setZoom(1);
      drift(0, 0);
    },
    11: () => openApp(0),
    17: closeApp,
    18: () => drift(-1.2, -0.4),
    20: () => drift(0.4, 0.9),
    22: () => {
      drift(0, 0);
      openApp(4);
    },
    27: closeApp,
    28: () => openApp(1),
    34: closeApp,
  };
  let tick = 0;
  const step = (): void => {
    steps[tick % LOOP]?.();
    tick++;
  };
  step();
  return live.every(1, step);
}
