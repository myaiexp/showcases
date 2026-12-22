// A row of equal panes with a caption under each, for stages that compare several renderers
import { availableWidth, sceneHeight } from './chrome.ts';

const GAP = 12;

export interface PaneRowOptions {
  preview: boolean;
  /** One pane per entry, with that caption under it. Default: one pane with no caption. */
  captions?: readonly string[];
  /** Full-view width cap of the whole row in CSS px. */
  width?: number;
  /** Full-view width cap of each pane in CSS px. */
  paneWidth?: number;
  /** Full-view height including the caption, in CSS px. Cards are always 200. */
  height: number;
}

export interface RowPane {
  /** The positioned, clipped box for one renderer. */
  box: HTMLDivElement;
  width: number;
  height: number;
  caption: HTMLDivElement | null;
}

/** Makes the row; pass `row` to `createChrome` as its scene. */
export function createPaneRow(el: HTMLElement, o: PaneRowOptions): { row: HTMLDivElement; panes: RowPane[] } {
  const { preview } = o;
  const captions = o.captions ?? [null];
  const n = captions.length;
  const avail = availableWidth(el, preview, o.width);
  const rowWidth = preview ? avail : Math.min(avail, o.width ?? avail);
  const captionHeight = captions[0] === null ? 0 : preview ? 16 : 22;
  const height = Math.floor(sceneHeight(preview, o.height) - captionHeight);
  const width = Math.floor(Math.min((rowWidth - GAP * (n - 1)) / n, preview ? avail : (o.paneWidth ?? avail)));

  const row = document.createElement('div');
  row.style.cssText = `display:flex;justify-content:center;align-items:flex-start;gap:${GAP}px;width:100%`;
  const panes = captions.map((text): RowPane => {
    const cell = document.createElement('div');
    cell.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
    const box = document.createElement('div');
    box.style.cssText = `position:relative;width:${width}px;height:${height}px;overflow:hidden;border-radius:6px`;
    cell.append(box);
    let caption: HTMLDivElement | null = null;
    if (text !== null) {
      caption = document.createElement('div');
      caption.style.cssText = `font:${preview ? 11 : 13}px/1.3 ui-monospace,monospace;color:var(--fg-2);
        text-align:center;max-width:${width}px;overflow-wrap:anywhere`;
      caption.textContent = text;
      cell.append(caption);
    }
    row.append(cell);
    return { box, width, height, caption };
  });
  return { row, panes };
}
