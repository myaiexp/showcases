// Wraps an example body as a Mount, in the gallery page or in an iframe of its own
import type { Mount, MountContext } from '@/types.ts';
import { mountFrame } from './host.ts';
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

/** What the gallery page leaves on an example iframe's window before importing the module. */
export interface FrameHost {
  el: HTMLElement;
  ctx: MountContext;
  options: ExampleOptions;
  start(mounted: Promise<() => void>): void;
}

declare global {
  interface Window {
    __univerHost?: FrameHost;
  }
}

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
  const host = window.__univerHost;
  if (host) {
    host.start(mountHere(host.el, host.ctx, run, host.options));
    return () => () => {};
  }
  if (opts.frame) return (el, ctx) => mountFrame(el, ctx, moduleUrl, opts);
  return (el, ctx) => mountHere(el, ctx, run, opts);
}
