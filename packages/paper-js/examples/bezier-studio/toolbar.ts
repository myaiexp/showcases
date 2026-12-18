// Overlay UI: tool rail, action bar, operations bar and the status line (full view only)
import type { Stage } from '../../shared/stage.ts';
import { PALETTE, type BoolOp, type Doc, type ToolName } from './doc.ts';
import { ICONS, type IconName } from './icons.ts';
import { BOOL_PROMPT, recolor, remove, simplify, smooth, startBoolean } from './ops.ts';
import { stamp, type Stamp } from './shapes.ts';

export interface Toolbar {
  /** Switches between the wide and the narrow layout; returns the free area left for the artboard. */
  layout(width: number, height: number): { x: number; y: number; w: number; h: number };
}

const NARROW = 720;

function make<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = cls;
  parent.append(node);
  return node;
}

export function buildToolbar(stage: Stage, doc: Doc, exportName: string): Toolbar {
  const root = make('div', 'studio', stage.frame);
  const top = make('div', 'top', root);
  const status = make('div', 'status', top);
  const text = make('span', 'say', status);
  const rail = make('div', 'rail', root);
  const acts = make('div', 'acts', top);
  const ops = make('div', 'ops', root);

  const button = (parent: HTMLElement, cls: string, label: string, run: () => void, icon?: IconName): HTMLButtonElement => {
    const b = make('button', `btn ${cls}`, parent);
    b.type = 'button';
    b.title = label;
    b.setAttribute('aria-label', label);
    if (icon) b.innerHTML = ICONS[icon];
    b.addEventListener('click', () => stage.run(run));
    return b;
  };
  const group = (parent: HTMLElement): HTMLElement => make('div', 'group', parent);
  const sep = (parent: HTMLElement): void => void make('span', 'sep', parent);

  const toolButtons = new Map<ToolName, HTMLButtonElement>();
  const tools = group(rail);
  toolButtons.set('select', button(tools, 'tool', 'Select (V)', () => doc.setTool('select'), 'select'));
  toolButtons.set('pen', button(tools, 'tool', 'Pen (P)', () => doc.setTool('pen'), 'pen'));
  sep(rail);
  const stamps = group(rail);
  const stampList: [Stamp, string][] = [['star', 'Star'], ['circle', 'Circle'], ['round', 'Rounded rectangle'], ['hex', 'Hexagon']];
  for (const [kind, label] of stampList) {
    button(stamps, '', `${label}: add to the page`, () => {
      doc.setTool('select');
      stamp(doc, kind);
    }, kind);
  }

  const undo = button(acts, '', 'Undo (Ctrl+Z)', () => doc.undo(), 'undo');
  const redo = button(acts, '', 'Redo (Ctrl+Shift+Z)', () => doc.redo(), 'redo');
  const del = button(acts, '', 'Delete (Del)', () => remove(doc), 'trash');
  const urls = new Set<string>();
  stage.onDispose(() => {
    for (const url of urls) URL.revokeObjectURL(url);
    urls.clear();
  });
  button(acts, 'accent', 'Export as SVG', () => {
    doc.settle();
    const url = URL.createObjectURL(new Blob([doc.exportSvg()], { type: 'image/svg+xml' }));
    urls.add(url);
    const link = document.createElement('a');
    link.href = url;
    link.download = exportName;
    link.click();
    doc.say('Exported as SVG');
    stage.after(2000, () => {
      URL.revokeObjectURL(url);
      urls.delete(url);
    });
  }, 'save');

  const done = button(status, 'pill', 'Finish the path (Enter)', () => doc.draft?.finish(), 'done');
  done.append(' Done');
  const cancel = button(status, 'pill quiet', 'Cancel (Esc)', () => {
    if (!doc.draft?.cancel()) {
      doc.pending = null;
      doc.changed();
    }
  });
  cancel.textContent = 'Cancel';

  const boolButtons = new Map<BoolOp, HTMLButtonElement>();
  const bools = group(ops);
  const boolList: [BoolOp, string][] = [['unite', 'Unite'], ['subtract', 'Subtract'], ['intersect', 'Intersect'], ['exclude', 'Exclude'], ['divide', 'Divide']];
  for (const [op, label] of boolList) {
    boolButtons.set(op, button(bools, '', `${label}: select two shapes, or one and then pick the second`, () => startBoolean(doc, op), op));
  }
  sep(ops);
  const edit = group(ops);
  button(edit, '', 'Smooth the selection', () => smooth(doc), 'smooth');
  button(edit, '', 'Simplify the selection', () => simplify(doc), 'simplify');
  sep(ops);
  const swatches = group(ops);
  const swatchButtons = PALETTE.map((c) => {
    const b = button(swatches, 'swatch', `${c.name}: colour the selection and new shapes`, () => recolor(doc, c.hex));
    b.style.setProperty('--swatch', c.hex);
    make('span', 'chip', b);
    return b;
  });

  const hint = (): string => {
    if (doc.pending) return BOOL_PROMPT[doc.pending];
    if (doc.draft) return 'Click for a corner, drag for a curve. Click the first point to close, or press Done';
    if (doc.message) return doc.message;
    if (doc.tool === 'pen') return 'Pen: click to place points, drag to pull a curve';
    const n = doc.items.length;
    if (n === 0) return 'Select: tap a shape, drag it to move';
    return n === 1 ? 'Drag the points and handles to reshape' : `${n} shapes selected`;
  };
  const refresh = (): void => {
    for (const [name, b] of toolButtons) b.setAttribute('aria-pressed', String(doc.tool === name));
    for (const [op, b] of boolButtons) b.setAttribute('aria-pressed', String(doc.pending === op));
    swatchButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(PALETTE[i]!.hex === doc.color)));
    undo.disabled = !doc.history.canUndo && !doc.draft;
    redo.disabled = !doc.history.canRedo;
    del.disabled = doc.items.length === 0;
    done.hidden = !doc.draft;
    cancel.hidden = !doc.draft && !doc.pending;
    text.textContent = hint();
  };
  doc.onChange(refresh);
  refresh();

  let wasNarrow: boolean | null = null;
  return {
    layout(width, height) {
      const narrow = width < NARROW;
      if (narrow !== wasNarrow) {
        wasNarrow = narrow;
        root.classList.toggle('narrow', narrow);
        // On a narrow canvas the action buttons join the tool rail's row at the bottom.
        (narrow ? rail : top).append(acts);
      }
      if (narrow) return { x: 0, y: 40, w: width, h: height - 40 - 112 };
      return { x: 70, y: 52, w: width - 70, h: height - 52 - 70 };
    },
  };
}
