// Shared Monaco stage: editor panes, caption, readout, control bar, card typing and cleanup
//
// Every example is `export default monacoExample(import.meta.url, async (stage) => {…})`
// (example.ts), which builds this stage and disposes it on unmount. Inside, the example
// writes its own `stage.own(monaco.editor.create(stage.pane(), {…}))`, providers and
// controls. Read shared/traps.md first, and add every trap you find to it.
import type * as Monaco from 'monaco-editor';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';
import './setup.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

export interface StageOptions {
  /** Full-view scene width cap in CSS px (default 860). */
  width?: number;
  /** One line under the scene in the full view, such as "Type a dot after `console`". */
  hint?: string;
}

export interface PaneOptions {
  /** Full-view height in px (default 340). In a card panes share the 200px box. */
  height?: number;
  /** A small tag in the pane's top-right corner. */
  label?: string;
}

/** Anything with `dispose()`: an editor, a model, a provider registration, a collection. */
export type Ownable = { dispose(): unknown };

export interface TypeOptions {
  /** Characters per second (default 28). */
  cps?: number;
}

export interface Stage extends Lifecycle {
  /** The scene box: panes stack in it. Other DOM may go here directly. */
  root: HTMLDivElement;
  /** Scene width in CSS px: about 280 in a card. */
  width: number;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** Editor font size: 14 in the full view, 11 in a card. Pass as `fontSize: stage.font`. */
  font: number;
  /** A new full-width box in the scene: pass it to monaco.editor.create as the container. */
  pane(o?: PaneOptions): HTMLDivElement;
  /** Disposes `thing` on cleanup (last registered first, after every onDispose) and returns it. */
  own<T extends Ownable>(thing: T): T;
  /**
   * Types `text` into the editor at its cursor, one character at a time, as a keyboard
   * would: `editor.trigger('keyboard', 'type', { text })`, so auto-closing, auto-indent and
   * suggestions react as they do to real keys. Cards use it to look alive.
   */
  type(editor: Monaco.editor.ICodeEditor, text: string, o?: TypeOptions): Promise<void>;
  /** Runs `script` again and again until unmount (a throw goes to the console and ends it). */
  loop(script: () => Promise<unknown>): void;
  /** Sets the plain-English line under the scene (a small overlay line in cards). */
  say(text: string): void;
  /** Sets the monospaced readout under the scene in the full view (cards have none). */
  info(text: string): void;
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  text(label: string, o: Opts<controls.TextOptions>): controls.Control<string, HTMLInputElement> | null;
  color(label: string, o: Opts<controls.ColorOptions>): controls.Control<string, HTMLInputElement> | null;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'monaco-editor', parent: ctx.signal });
  const avail = el.clientWidth || (preview ? 280 : 860);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 860));

  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  const root = document.createElement('div');
  root.style.cssText = `position:relative;box-sizing:border-box;width:${width}px;flex:none;overflow:hidden;
    display:flex;flex-direction:column;gap:${preview ? 3 : 10}px;background:#1e1e1e;color:#d4d4d4;
    border-radius:${preview ? 0 : 8}px;${preview ? 'height:200px' : ''}`;
  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;right:6px;bottom:3px;z-index:60;font:11px/1.3 ui-monospace,monospace;color:#f4f1e8;pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 0 3px #000,0 0 3px #000,0 0 3px #000'
    : 'font-size:14px;line-height:1.45;color:var(--fg-1);text-align:center;max-width:860px;min-height:1.45em';
  wrap.append(root);
  if (preview) root.append(caption);
  else wrap.append(caption);

  let panel: HTMLPreElement | null = null;
  if (!preview) {
    panel = document.createElement('pre');
    panel.style.cssText = `margin:0;padding:8px 12px;max-width:${width}px;width:100%;box-sizing:border-box;
      max-height:240px;overflow:auto;font:12px/1.5 ui-monospace,monospace;color:var(--fg-2);
      background:var(--bg-surface);border-radius:6px;white-space:pre-wrap;overflow-wrap:anywhere;display:none`;
    wrap.append(panel);
  }
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:860px';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:860px';
    wrap.append(bar);
  }
  el.append(wrap);

  // Registered first, so it runs last: owned things go after every other cleanup.
  const owned: Ownable[] = [];
  life.onDispose(() => {
    for (const thing of owned.splice(0).reverse()) {
      try {
        thing.dispose();
      } catch (err) {
        console.error('monaco-editor: cleanup failed', err);
      }
    }
    wrap.remove();
  });
  const signal = life.signal;

  function pane(o: PaneOptions = {}): HTMLDivElement {
    const cell = document.createElement('div');
    // In a card the panes split the box; in the full view each has its own height.
    cell.style.cssText = preview
      ? 'position:relative;width:100%;flex:1 1 0;min-height:0'
      : `position:relative;width:100%;flex:none;height:${o.height ?? 340}px`;
    if (o.label) {
      const tag = document.createElement('div');
      tag.textContent = o.label;
      tag.style.cssText = `position:absolute;right:${preview ? 4 : 18}px;top:2px;z-index:50;pointer-events:none;
        font:${preview ? 9 : 11}px/1.3 ui-monospace,monospace;padding:1px 6px;border-radius:4px;
        color:#f4f1e8;background:rgba(0,0,0,0.6)`;
      cell.append(tag);
    }
    root.insertBefore(cell, caption.parentElement === root ? caption : null);
    return cell;
  }

  async function type(editor: Monaco.editor.ICodeEditor, text: string, o: TypeOptions = {}): Promise<void> {
    const gap = 1000 / (o.cps ?? 28);
    for (const ch of text) {
      // A newline goes through as the Enter key's text, so auto-indent applies.
      editor.trigger('keyboard', 'type', { text: ch });
      await life.wait(ch === '\n' ? gap * 4 : gap);
    }
  }

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    width,
    bar,
    preview,
    font: preview ? 11 : 14,
    pane,
    own(thing) {
      if (life.disposed) thing.dispose();
      else owned.push(thing);
      return thing;
    },
    type,
    loop(script) {
      life.play(async () => {
        for (;;) await script();
      });
    },
    say(text) {
      caption.textContent = text;
    },
    info(text) {
      if (!panel) return;
      panel.textContent = text;
      panel.style.display = text ? 'block' : 'none';
    },
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    text: (label, o) => (bar ? controls.text(bar, { ...o, label, signal }) : null),
    color: (label, o) => (bar ? controls.color(bar, { ...o, label, signal }) : null),
  };
}
