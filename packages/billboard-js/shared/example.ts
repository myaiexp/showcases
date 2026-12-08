// Wraps an example body as a Mount, in the gallery page or in an iframe of its own
import type { Mount, MountContext } from '@/types.ts';
import { mountFrame } from './host.ts';
import { createStage, type Stage, type StageOptions } from './stage.ts';

/** An example's body: generate charts on the stage. Cleanup is the stage's. */
export type Run = (stage: Stage) => void | Promise<void>;

export interface ExampleOptions extends StageOptions {
  /**
   * Run in an iframe with its own copy of billboard.js. Needed by anything that would change
   * charts in other cards: the `billboard.js/canvas` resolvers install no-op shape modules on
   * the one `ChartInternal.prototype` every chart in the window shares (traps.md), and a
   * theme's colour pattern is cached on `document.body` by the first chart that reads it.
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
    __bbHost?: FrameHost;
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
 * `export default bbExample(import.meta.url, (stage) => {…}, { frame: true })`.
 * In the gallery page a framed example returns a Mount that builds the iframe; inside the
 * iframe the same module runs again, finds the host's handshake and mounts there, against
 * that window's own billboard.js. Call resolvers (`bar()`, `canvas()`) inside the body, never
 * at module top level: the gallery page evaluates the module too.
 */
export function bbExample(moduleUrl: string, run: Run, opts: ExampleOptions = {}): Mount {
  const host = window.__bbHost;
  if (host) {
    host.start(mountHere(host.el, host.ctx, run, host.options));
    return () => () => {};
  }
  if (opts.frame) return (el, ctx) => mountFrame(el, ctx, moduleUrl, opts);
  return (el, ctx) => mountHere(el, ctx, run, opts);
}
