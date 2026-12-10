// Wraps a Shiki + Monaco example as a Mount that always runs in an iframe with its own copy of Monaco
import type * as Monaco from 'monaco-editor';
import type { Mount, MountContext } from '@/types.ts';
import { mountFrame } from './monaco-host.ts';
import { createStage, type Stage, type StageOptions } from './stage.ts';

/** An example's body: build editors on the stage. `monaco` is this window's own copy. */
export type Run = (stage: Stage, monaco: typeof Monaco) => void | Promise<void>;

/** What the gallery page leaves on an example iframe's window before importing the module. */
export interface FrameHost {
  el: HTMLElement;
  ctx: MountContext;
  options: StageOptions;
  start(mounted: Promise<() => void>): void;
}

declare global {
  interface Window {
    __shikiMonacoHost?: FrameHost;
  }
}

async function mountHere(el: HTMLElement, ctx: MountContext, run: Run, opts: StageOptions): Promise<() => void> {
  const stage = createStage(el, ctx, opts);
  try {
    // Loaded here and nowhere else, so the gallery page never pulls Monaco in.
    const { monaco } = await import('./monaco-setup.ts');
    if (stage.disposed) return stage.dispose;
    await run(stage, monaco);
  } catch (err) {
    stage.dispose();
    throw err;
  }
  return stage.dispose;
}

/**
 * `export default shikiMonacoExample(import.meta.url, async (stage, monaco) => {…})`.
 * `shikiToMonaco` patches `monaco.editor.setTheme` and `create` and defines themes, which is
 * one set per window, so every example runs in an iframe: in the gallery page this returns a
 * Mount that builds it; inside the iframe the same module runs again, finds the host's
 * handshake and mounts there against that window's own Monaco.
 */
export function shikiMonacoExample(moduleUrl: string, run: Run, opts: StageOptions = {}): Mount {
  const host = window.__shikiMonacoHost;
  if (host) {
    host.start(mountHere(host.el, host.ctx, run, host.options));
    return () => () => {};
  }
  return (el, ctx) => mountFrame(el, ctx, moduleUrl, opts);
}

/** A pane for an editor: a fixed height in the full view, the card's share of the 200px box in a card. */
export function editorPane(stage: Stage, cls: string, height = 320): HTMLDivElement {
  const pane = stage.pane(cls);
  pane.style.cssText = stage.preview ? 'flex:1;min-height:0' : `height:${height}px`;
  return pane;
}

/** Editor options shared by the examples: no minimap, small in a card, no scrollbars in a card. */
export function baseOptions(stage: Stage): Monaco.editor.IStandaloneEditorConstructionOptions {
  return {
    automaticLayout: true,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    fontSize: stage.preview ? 11 : 14,
    lineNumbers: stage.preview ? 'off' : 'on',
    folding: !stage.preview,
    glyphMargin: false,
    renderLineHighlight: 'none',
    padding: { top: 8, bottom: 8 },
    scrollbar: stage.preview ? { vertical: 'hidden', horizontal: 'hidden' } : undefined,
    overviewRulerLanes: 0,
    contextmenu: false,
  };
}

/** Types `text` at the editor's cursor one character at a time, as keys would. */
export async function typeText(stage: Stage, editor: Monaco.editor.ICodeEditor, text: string, cps = 30): Promise<void> {
  for (const ch of text) {
    editor.trigger('keyboard', 'type', { text: ch });
    await stage.wait(ch === '\n' ? 1000 / cps * 4 : 1000 / cps);
  }
}
