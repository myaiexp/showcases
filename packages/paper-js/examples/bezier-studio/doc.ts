// The document: artboard, artwork group, selection, tool state, history and SVG export
import paper from 'paper';
import { createHistory, type History } from './history.ts';

export const ART_W = 480;
export const ART_H = 360;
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
export type BoolOp = 'unite' | 'subtract' | 'intersect' | 'exclude' | 'divide';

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

function gridLines(): paper.CompoundPath {
  const step = 24;
  const lines: paper.Path[] = [];
  for (let x = step; x < ART_W; x += step) lines.push(new paper.Path.Line({ from: [x, 0], to: [x, ART_H], insert: false }));
  for (let y = step; y < ART_H; y += step) lines.push(new paper.Path.Line({ from: [0, y], to: [ART_W, y], insert: false }));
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
  const rect = new paper.Rectangle(0, 0, ART_W, ART_H);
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
  const grid = gridLines();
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
      const z = Math.max(0.2, Math.min((region.w - 2 * margin) / ART_W, (region.h - 2 * margin) / ART_H, 1.6));
      view.zoom = z;
      const dx = width / 2 - (region.x + region.w / 2);
      const dy = height / 2 - (region.y + region.h / 2);
      view.center = new paper.Point(ART_W / 2 + dx / z, ART_H / 2 + dy / z);
    },
    exportSvg() {
      // Only the page and the artwork go out: lift the shadow, grid and overlay out for the export.
      shadow.remove();
      grid.remove();
      overlay.remove();
      try {
        return quiet(() => project.exportSVG({ asString: true, bounds: rect.clone() }) as string);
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
  const history = createHistory(art, quiet, () => {
    doc.items = [];
    doc.pending = null;
    doc.paint();
    doc.changed();
  });
  return doc;
}
