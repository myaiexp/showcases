// Panes inside one scene box: a flex cell with an optional corner tag

export interface CellOptions {
  /** Square corners and a smaller tag, for a card or a showcase. */
  flat?: boolean;
  /** A small tag in the cell's top-left corner, such as "canvas" or "peer A". */
  label?: string;
  /** Flex weight against the other cells (default 1). */
  grow?: number;
  /** The stage's caption: in a card it sits in the scene, and cells go in front of it. */
  before?: HTMLElement | null;
}

/** Adds a cell that shares `root` (a flex box) with the other cells. The package fills it. */
export function createCell(root: HTMLElement, o: CellOptions = {}): HTMLDivElement {
  const cell = document.createElement('div');
  cell.style.cssText = `position:relative;flex:${o.grow ?? 1} 1 0;min-width:0;min-height:0;
    overflow:hidden;border-radius:${o.flat ? 0 : 6}px`;
  if (o.label) cell.append(paneTag(o.label, o.flat));
  root.insertBefore(cell, o.before?.parentElement === root ? o.before : null);
  return cell;
}

/** The corner tag alone, for a package that lays its panes out differently. */
export function paneTag(label: string, flat = false): HTMLDivElement {
  const tag = document.createElement('div');
  tag.textContent = label;
  tag.style.cssText = `position:absolute;left:6px;top:5px;z-index:50;pointer-events:none;
    font:${flat ? 10 : 11}px/1.3 ui-monospace,monospace;padding:1px 6px;border-radius:4px;
    color:#f4f1e8;background:rgba(0,0,0,0.55)`;
  return tag;
}
