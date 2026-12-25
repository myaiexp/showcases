// Wraps an example body as a Mount, in the gallery page or in an iframe of its own
import { framedExample, type FrameSettings } from '@/stage/framed-example.ts';
import type { Mount, MountContext } from '@/types.ts';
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

const FRAME: FrameSettings = { name: 'billboard.js', title: 'billboard.js example', height: 480 };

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
  return framedExample(moduleUrl, (el, ctx) => mountHere(el, ctx, run, opts), opts.frame ? FRAME : null);
}
