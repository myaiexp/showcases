// The document: artboard, artwork group, selection, tool state, history and SVG export
import paper from 'paper';
import type { BooleanOp } from '../../shared/combine.ts';
import { createHistory, type History } from './history.ts';

/** The page: landscape by default, portrait when the free area is clearly taller than wide. */
export const LANDSCAPE = { w: 480, h: 360 } as const;
export const PORTRAIT = { w: 360, h: 480 } as const;
export const PAGE = '#fbf7ee';
export const INK = '#20232b';
export const ACCENT = '#2f6bff';
/** The curated swatches: warm paper-print colours that sit well together. */
export const PALETTE = [
  { name: 'Vermilion', hex: '#e8553d' },
  { name: 'Amber', hex: '#f2a33a' },
  { name: 'Butter', hex: '#f4d35e' },
  { name: 'Moss', hex: '#5aa469' },
  { name: 'Teal', hex: '#2f8fa8' },
  { name: 'Indigo', hex: '#3b5ba9' },
  { name: 'Plum', hex: '#8a5fb8' },
  { name: 'Ink', hex: '#2a2f3a' },
] as const;

export type ToolName = 'select' | 'pen';
export type BoolOp = BooleanOp;

/** A pen path still being drawn: finished or dropped when anything else acts. */
export interface Draft {
  finish(): void;
  cancel(): boolean;
}

export interface Doc {
  readonly scope: paper.PaperScope;
  readonly art: paper.Group;
  /** Overlay layer for rubber bands and markers; never exported or saved. */
  readonly overlay: paper.Layer;
  readonly history: History;
  /** True while the page is the portrait one. */
  readonly portrait: boolean;
  readonly page: { readonly w: number; readonly h: number };
  readonly tools: Partial<Record<ToolName, paper.Tool>>;
  tool: ToolName;
  /** A boolean waiting for its second shape, set by the toolbar. */
  pending: BoolOp | null;
  color: string;
  message: string;
  draft: Draft | null;
  /** The selection in the order it was picked (the first is the one booleans keep the style of). */
  items: paper.Item[];
  readonly zoom: number;
  select(items: paper.Item[]): void;
  toggle(item: paper.Item): void;
  clear(): void;
  /** Redraws the selection after items changed. */
  paint(): void;
  setTool(name: ToolName): void;
  say(message: string): void;
  /** Sets the canvas's CSS cursor. */
  cursor(css: string): void;
  /** Records a history state and tells the listeners. */
  commit(): void;
  undo(): void;
  redo(): void;
  /** Finishes a pen draft first: call before any action that reads or changes the artwork. */
  settle(): void;
  layout(width: number, height: number, region: { x: number; y: number; w: number; h: number }): void;
  exportSvg(): string;
  onChange(fn: () => void): void;
  /** Tells the listeners that selection, tool, prompt or history changed. */
  changed(): void;
}

function gridLines(w: number, h: number): paper.CompoundPath {
  const step = 24;
  const lines: paper.Path[] = [];
  for (let x = step; x < w; x += step) lines.push(new paper.Path.Line({ from: [x, 0], to: [x, h], insert: false }));
  for (let y = step; y < h; y += step) lines.push(new paper.Path.Line({ from: [0, y], to: [w, y], insert: false }));
  return new paper.CompoundPath({
    children: lines,
    strokeColor: new paper.Color(0.5, 0.4, 0.25, 0.14),
    strokeWidth: 1,
    strokeScaling: false,
  });
}

export function createDoc(scope: paper.PaperScope, preview: boolean): Doc {
  const project = scope.project;
  const view = scope.view;
  let size: { w: number; h: number } = LANDSCAPE;
  const rect = new paper.Rectangle(0, 0, size.w, size.h);
  const back = project.activeLayer;
  // Back layer: a shadowed sheet, the page and a grid. Only the page is exported.
  const shadow = new paper.Path.Rectangle({
    rectangle: rect,
    fillColor: PAGE,
    shadowColor: new paper.Color(0, 0, 0, 0.5),
    shadowBlur: preview ? 8 : 26,
    shadowOffset: new paper.Point(0, 6),
  });
  const page = new paper.Path.Rectangle({ rectangle: rect, fillColor: PAGE });
  let grid = gridLines(size.w, size.h);
  const artLayer = new paper.Layer();
  const art = new paper.Group();
  const overlay = new paper.Layer();
  artLayer.activate();

  const listeners: (() => void)[] = [];
  /** Runs `fn` with the selection marks off (exportJSON and exportSVG would write them). */
  const quiet = <T>(fn: () => T): T => {
    project.deselectAll();
    try {
      return fn();
    } finally {
      doc.paint();
    }
  };
  /** Carries artwork between the pages: scaled to the portrait width and centred, or back. */
  const remap = (toPortrait: boolean): void => {
    const s = PORTRAIT.w / LANDSCAPE.w;
    const dy = (PORTRAIT.h - LANDSCAPE.h * s) / 2;
    if (toPortrait) {
      art.scale(s, new paper.Point(0, 0));
      art.translate(new paper.Point(0, dy));
    } else {
      art.translate(new paper.Point(0, -dy));
      art.scale(1 / s, new paper.Point(0, 0));
    }
  };
  /** Changes only the page: the artwork follows it and the history keeps its states. */
  const setPortrait = (portrait: boolean): void => {
    if (portrait === (size === PORTRAIT)) return;
    doc.settle();
    size = portrait ? PORTRAIT : LANDSCAPE;
    shadow.bounds = page.bounds = new paper.Rectangle(0, 0, size.w, size.h);
    grid.remove();
    grid = gridLines(size.w, size.h);
    back.insertChild(2, grid);
    quiet(() => remap(portrait));
    doc.paint();
  };
  const doc: Doc = {
    scope,
    art,
    overlay,
    tools: {},
    tool: 'select',
    pending: null,
    color: PALETTE[0].hex,
    message: '',
    draft: null,
    items: [],
    get portrait() {
      return size === PORTRAIT;
    },
    get page() {
      return size;
    },
    get history() {
      return history;
    },
    get zoom() {
      return view.zoom;
    },
    select(items) {
      doc.message = '';
      doc.items = items;
      doc.paint();
      doc.changed();
    },
    toggle(item) {
      doc.select(doc.items.includes(item) ? doc.items.filter((i) => i !== item) : [...doc.items, item]);
    },
    clear() {
      if (doc.items.length === 0 && !doc.pending) return;
      doc.pending = null;
      doc.select([]);
    },
    paint() {
      project.deselectAll();
      doc.items = doc.items.filter((i) => i.parent === art);
      for (const item of doc.items) {
        item.selectedColor = new paper.Color(ACCENT);
        if (doc.items.length === 1 && item instanceof paper.Path) item.fullySelected = true;
        else item.selected = true;
      }
    },
    setTool(name) {
      doc.draft?.finish();
      doc.tool = name;
      doc.pending = null;
      doc.tools[name]?.activate();
      doc.cursor(name === 'pen' ? 'crosshair' : 'default');
      if (name === 'pen') doc.items = [];
      doc.paint();
      doc.message = '';
      doc.changed();
    },
    cursor(css) {
      const canvas: HTMLElement | null = view.element;
      if (canvas) canvas.style.cursor = css;
    },
    say(message) {
      doc.message = message;
      doc.changed();
    },
    commit() {
      doc.history.commit();
      doc.changed();
    },
    undo() {
      if (doc.draft?.cancel()) return doc.changed();
      doc.draft?.finish();
      if (doc.history.undo()) doc.say('Undone');
    },
    redo() {
      if (doc.draft?.cancel()) return doc.changed();
      if (doc.history.redo()) doc.say('Redone');
    },
    settle() {
      doc.draft?.finish();
    },
    layout(width, height, region) {
      const margin = 14;
      setPortrait(!preview && region.h > region.w * 1.25);
      const z = Math.max(0.2, Math.min((region.w - 2 * margin) / size.w, (region.h - 2 * margin) / size.h, 1.6));
      view.zoom = z;
      const dx = width / 2 - (region.x + region.w / 2);
      const dy = height / 2 - (region.y + region.h / 2);
      view.center = new paper.Point(size.w / 2 + dx / z, size.h / 2 + dy / z);
    },
    exportSvg() {
      // Only the page and the artwork go out: lift the shadow, grid and overlay out for the export.
      shadow.remove();
      grid.remove();
      overlay.remove();
      try {
        return quiet(() => project.exportSVG({ asString: true, bounds: new paper.Rectangle(0, 0, size.w, size.h) }) as string);
      } finally {
        back.insertChildren(0, [shadow]);
        back.insertChildren(2, [grid]);
        project.addLayer(overlay);
      }
    },
    onChange(fn) {
      listeners.push(fn);
    },
    changed() {
      for (const fn of listeners) fn();
    },
  };
  const history = createHistory(
    art,
    quiet,
    () => size === PORTRAIT,
    (was) => {
      // A state from the other page is carried over to this one.
      if (was !== (size === PORTRAIT)) remap(size === PORTRAIT);
      doc.items = [];
      doc.pending = null;
      doc.paint();
      doc.changed();
    },
  );
  return doc;
}
