// Wraps an example body as a Mount, in the gallery page or in an iframe of its own
import { framedExample, type FrameSettings } from '@/stage/framed-example.ts';
import type { Mount, MountContext } from '@/types.ts';
import { createStage, type Stage, type StageOptions } from './stage.ts';

/** An example's body: build editors on the stage. Cleanup is the stage's. */
export type Run = (stage: Stage) => void | Promise<void>;

export interface ExampleOptions extends StageOptions {
  /**
   * Run in an iframe with its own copy of Univer. Needed by anything Univer keeps once per
   * window: the theme (written as CSS variables on `:root`), light mode (`darkMode` toggles
   * a class on `<html>`), `univerAPI.toggleDarkMode`/`setTheme`. In the gallery page those
   * would restyle every other card.
   */
  frame?: boolean;
}

const FRAME: FrameSettings = { name: 'univer', title: 'Univer example', height: 560 };

async function mountHere(el: HTMLElement, ctx: MountContext, run: Run, opts: StageOptions): Promise<() => void> {
  const stage = createStage(el, ctx, opts);
  try {
    await run(stage);
  } catch (err) {
    stage.dispose();
    throw err;
  }
  return stage.dispose;
}

/**
 * `export default univerExample(import.meta.url, async (stage) => {…}, { frame: true })`.
 * In the gallery page a framed example returns a Mount that builds the iframe; inside the
 * iframe the same module runs again, finds the host's handshake and mounts there, against
 * that window's own Univer.
 */
export function univerExample(moduleUrl: string, run: Run, opts: ExampleOptions = {}): Mount {
  return framedExample(moduleUrl, (el, ctx) => mountHere(el, ctx, run, opts), opts.frame ? FRAME : null);
}
