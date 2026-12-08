// Runs each melonJS example in its own iframe, so each gets its own engine
import { type Application, device, event, video } from 'melonjs';
import type { Mount } from '@/types.ts';
import { mountFrame } from './host.ts';

/**
 * melonJS keeps its game state as module state: one `state` manager whose current Stage
 * every Application draws, one event bus whose TICK drives every Application, one
 * `loader`, `input`, `audio`, `timer` and default `game`. Two examples on one page would
 * draw each other's stages. So each example runs in an iframe that imports the example's
 * own module again: ES modules are cached per document, so the iframe gets its own copy
 * of melonJS. Removing the iframe ends its loop, timers and sound. Traps: ./traps.md.
 */

type Settings = NonNullable<ConstructorParameters<typeof Application>[2]>;

/** What an example's run function gets. Everything here lives as long as the example. */
export interface Stage {
  /** True in a 200px gallery card: no input, no network, no sound, keep it light. */
  readonly preview: boolean;
  /**
   * The Application settings every example spreads in first, then adds its own:
   * the iframe's `#screen` as parent, scaled to fit, and WebGL 2 even on a software
   * GPU (the engine refuses one by default and AUTO would quietly fall back to Canvas).
   */
  readonly settings: Settings;
  /** The control row above the view (full view only; null in cards). See ./controls.ts. */
  readonly bar: HTMLElement | null;
  /** A text block under the view (full view only; null in cards). */
  readout(): HTMLPreElement | null;
  /** A one-line caption over the view's bottom edge, in cards and the full view. */
  caption(text: string): void;
  /** Registers a teardown that runs before the iframe goes. */
  onDispose(fn: () => void): void;
}

/** An example's body, written as the docs write a game: new Application, init, build. */
export type Run = (stage: Stage) => void | Promise<void>;

export interface FrameOptions {
  /** Height of the view in the full view, px. Default 460. */
  height?: number;
}

/** What the example's module hands the host when it runs inside its iframe. */
export interface FrameEntry {
  run: Run;
  /** Pinned backend and the realm-local settings, made with this iframe's melonJS. */
  settings: Settings;
  /** Destroys every Application this iframe's melonJS started. */
  stopApps(): void;
}

/** The handshake the host leaves on the iframe's window before importing the module. */
export interface FrameHost {
  start(entry: FrameEntry): void;
}

declare global {
  interface Window {
    __melonHost?: FrameHost;
  }
}

/**
 * Wraps an example: `export default melonExample(import.meta.url, async (stage) => {…})`.
 * In the gallery page it returns a Mount that builds the iframe; inside the iframe the
 * same call finds the host's handshake and gives it `run`.
 */
export function melonExample(moduleUrl: string, run: Run, opts: FrameOptions = {}): Mount {
  const host = window.__melonHost;
  if (host) {
    // The gallery is this game's host: the gallery decides when it runs, so focus moving
    // to a slider in the gallery page must not pause it (melonjs-platforms, device docs).
    device.setFocusEvents(false);
    const apps: Application[] = [];
    event.on(event.GAME_INIT, (app: Application) => apps.push(app));
    host.start({
      run,
      settings: {
        parent: 'screen',
        scale: 'auto',
        scaleMethod: 'fit',
        renderer: video.WEBGL,
        failIfMajorPerformanceCaveat: false,
        consoleHeader: false,
      },
      stopApps: () => {
        for (const app of apps.splice(0)) app.destroy();
      },
    });
    return () => () => {};
  }
  return (el, ctx) => mountFrame(el, ctx, moduleUrl, opts);
}
