// The page furniture around a stage's scene: column, caption, readout panel, hint, control bar
//
// Styles are inline because an example's style.css is global within its own scope: a class here
// could be restyled by accident. A package that needs something else sets it on the element.

/** A card's scene height; a showcase's card is taller and uses src/stage/fill.ts instead. */
const CARD_HEIGHT = 200;
/** A card's width until it has been laid out. */
const CARD_WIDTH = 280;

export interface SceneOptions {
  preview: boolean;
  /** Full-view width cap in CSS px; omit it to span the column. */
  width?: number;
  /** Full-view height in CSS px; omit it to grow with the content. */
  height?: number;
}

export interface Scene {
  /** The box the library draws into: positioned, clipped, rounded in the full view. */
  root: HTMLDivElement;
  /** The box's size when it was made. `height` is 0 in a full view with no height given. */
  width: number;
  height: number;
}

/** The width `el` offers its content, or a stand-in while it has no layout yet. */
export function availableWidth(el: HTMLElement, preview: boolean, fallback = 760): number {
  return el.clientWidth || (preview ? CARD_WIDTH : fallback);
}

export const sceneHeight = (preview: boolean, height: number): number => (preview ? CARD_HEIGHT : height);

/** Makes the scene box for `createChrome`. Cards ignore `width` and `height`: they fill the card. */
export function createScene(el: HTMLElement, o: SceneOptions): Scene {
  const avail = availableWidth(el, o.preview, o.width);
  const width = Math.floor(o.preview ? avail : Math.min(avail, o.width ?? avail));
  const height = sceneHeight(o.preview, o.height ?? 0);
  const root = document.createElement('div');
  root.style.cssText = `position:relative;box-sizing:border-box;flex:none;overflow:hidden;
    width:${o.width === undefined ? '100%' : `${width}px`};border-radius:${o.preview ? 0 : 8}px`;
  if (height) root.style.height = `${height}px`;
  return { root, width, height };
}

export interface ChromeOptions {
  preview: boolean;
  /**
   * Adds the line `say()` writes: under the scene in the full view, over it in a card.
   * 'prose' is a sentence for the reader; 'readout' is monospaced and keeps line breaks.
   */
  caption?: 'prose' | 'readout';
  /** Cuts a card's caption to one line with an ellipsis instead of letting it wrap. */
  oneLine?: boolean;
  /** Adds the full view's panel for `info()`, at most this many CSS px wide. */
  panel?: number;
  /** A line in the full view saying what to click or press. */
  hint?: string;
  /** Width cap of the caption, hint and bar in CSS px (default 760). */
  maxWidth?: number;
}

export interface Chrome {
  /** The column holding everything. Remove it on dispose. */
  box: HTMLDivElement;
  /** The control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  caption: HTMLDivElement | null;
  panel: HTMLPreElement | null;
  /** Sets the caption. */
  say(text: string): void;
  /** Sets the panel's text; the panel is hidden while empty, and cards have none. */
  info(text: string): void;
}

const CARD_CAPTION = `position:absolute;left:6px;right:6px;bottom:4px;z-index:60;pointer-events:none;
  font:11px/1.3 ui-monospace,monospace;color:#f4f1e8;text-shadow:0 0 3px #000,0 0 3px #000,0 0 2px #000`;
const ONE_LINE = ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
const CAPTION = {
  prose: 'font-size:14px;line-height:1.45;color:var(--fg-1);min-height:1.45em',
  readout: 'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);min-height:1.4em;white-space:pre-wrap',
};

/** Puts `scene` in a column inside `el`, followed by the parts `o` asks for. */
export function createChrome(el: HTMLElement, scene: HTMLElement, o: ChromeOptions): Chrome {
  const { preview } = o;
  const maxWidth = `max-width:${o.maxWidth ?? 760}px`;
  const div = (css: string): HTMLDivElement => {
    const node = document.createElement('div');
    node.style.cssText = css;
    return node;
  };

  const box = div('display:flex;flex-direction:column;align-items:center;gap:10px;width:100%');
  box.append(scene);

  let caption: HTMLDivElement | null = null;
  if (o.caption && preview) {
    caption = div(CARD_CAPTION + (o.oneLine ? ONE_LINE : ''));
    scene.append(caption);
  } else if (o.caption) {
    caption = div(`${CAPTION[o.caption]};text-align:center;${maxWidth}`);
    box.append(caption);
  }

  let panel: HTMLPreElement | null = null;
  if (o.panel !== undefined && !preview) {
    panel = document.createElement('pre');
    panel.style.cssText = `display:none;margin:0;padding:8px 12px;box-sizing:border-box;
      width:100%;max-width:${o.panel}px;max-height:240px;overflow:auto;
      font:12px/1.5 ui-monospace,monospace;color:var(--fg-2);background:var(--bg-surface);
      border-radius:6px;white-space:pre-wrap;overflow-wrap:anywhere`;
    box.append(panel);
  }
  if (o.hint && !preview) {
    const hint = div(`font-size:13px;color:var(--fg-3);text-align:center;${maxWidth}`);
    hint.textContent = o.hint;
    box.append(hint);
  }
  let bar: HTMLDivElement | null = null;
  if (!preview) {
    bar = div(
      `display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;${maxWidth}`,
    );
    box.append(bar);
  }
  el.append(box);

  return {
    box,
    bar,
    caption,
    panel,
    say(text) {
      if (caption) caption.textContent = text;
    },
    info(text) {
      if (!panel) return;
      panel.textContent = text;
      panel.style.display = text ? 'block' : 'none';
    },
  };
}
