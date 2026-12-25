// Wraps an example body as a Mount, in the gallery page or in an iframe of its own
import { framedExample, type FrameSettings } from '@/stage/framed-example.ts';
import type { Mount, MountContext } from '@/types.ts';
import { createStage, type Stage, type StageOptions } from './stage.ts';

/** An example's body: build editors on the stage. Cleanup is the stage's. */
export type Run = (stage: Stage) => void | Promise<void>;

export interface ExampleOptions extends StageOptions {
  /**
   * Run in an iframe with its own copy of Monaco. Needed by anything Monaco keeps once per
   * window: the theme (`defineTheme`, `setTheme`, the `theme` option), language
   * registrations and providers, Monarch tokenizers, language-service defaults, global
   * keybinding rules and commands. In the gallery page those would reach every other card.
   */
  frame?: boolean;
}

const FRAME: FrameSettings = { name: 'monaco-editor', title: 'Monaco example', height: 420 };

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
 * `export default monacoExample(import.meta.url, async (stage) => {…}, { frame: true })`.
 * In the gallery page a framed example returns a Mount that builds the iframe; inside the
 * iframe the same module runs again, finds the host's handshake and mounts there, against
 * that window's own Monaco.
 */
export function monacoExample(moduleUrl: string, run: Run, opts: ExampleOptions = {}): Mount {
  return framedExample(moduleUrl, (el, ctx) => mountHere(el, ctx, run, opts), opts.frame ? FRAME : null);
}
