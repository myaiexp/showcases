// Shared Monaco stage: editor panes, caption, readout, control bar, card typing and cleanup
//
// Every example is `export default monacoExample(import.meta.url, async (stage) => {…})`
// (example.ts), which builds this stage and disposes it on unmount. Inside, the example
// writes its own `stage.own(monaco.editor.create(stage.pane(), {…}))`, providers and
// controls. Read shared/traps.md first, and add every trap you find to it.
import type * as Monaco from 'monaco-editor';
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { paneTag } from '@/stage/pane.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';
import './setup.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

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

export interface Stage extends Lifecycle, BoundControls {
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
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'monaco-editor', parent: ctx.signal });
  const { root, width } = createScene(el, { preview, width: opts.width ?? 860 });
  root.style.cssText += `;display:flex;flex-direction:column;gap:${preview ? 3 : 10}px;background:#1e1e1e;color:#d4d4d4`;
  const { box, bar, caption, say, info } = createChrome(el, root, {
    preview,
    caption: 'prose',
    oneLine: true,
    panel: width,
    hint: opts.hint,
    maxWidth: 860,
  });

  const { own } = createOwnership<Ownable>(
    life,
    (thing) => thing.dispose(),
    () => box.remove(),
  );

  function pane(o: PaneOptions = {}): HTMLDivElement {
    const cell = document.createElement('div');
    // In a card the panes split the box; in the full view each has its own height.
    cell.style.cssText = preview
      ? 'position:relative;width:100%;flex:1 1 0;min-height:0'
      : `position:relative;width:100%;flex:none;height:${o.height ?? 340}px`;
    if (o.label) {
      // Top-right, clear of the editor's scrollbar in the full view.
      const tag = paneTag(o.label, preview);
      tag.style.left = 'auto';
      tag.style.right = `${preview ? 4 : 18}px`;
      cell.append(tag);
    }
    root.insertBefore(cell, caption?.parentElement === root ? caption : null);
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
    ...boundControls(bar, life.signal),
    root,
    width,
    bar,
    preview,
    font: preview ? 11 : 14,
    pane,
    own,
    type,
    loop(script) {
      life.play(async () => {
        for (;;) await script();
      });
    },
    say,
    info,
  };
}
