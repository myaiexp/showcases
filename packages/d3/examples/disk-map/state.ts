// Disk Map: the model the views share: tree, focus, view mode, search, trash and what was freed
import * as d3 from 'd3';
import { analyze, type Analysis } from './scene.ts';
import { find, parentPath, remove, restore, type DiskNode, type Removed } from './tree.ts';

export type Mode = 'rings' | 'tiles';
export type Change = 'zoom' | 'tree' | 'mode' | 'query' | 'hover';

export interface TrashItem {
  path: string;
  name: string;
  size: number;
  dir: boolean;
  removed: Removed;
}

export interface DiskState {
  readonly root: DiskNode;
  readonly analysis: Analysis;
  readonly focusPath: string;
  readonly mode: Mode;
  readonly query: string;
  readonly trash: readonly TrashItem[];
  /** Bytes in the trash. */
  readonly freed: number;
  /** The path shown in the readout: what the pointer is over, else what was tapped. */
  readonly shown: string | null;
  focusNode(): DiskNode;
  /** The `n` biggest children of the focus folder. */
  largest(n: number): DiskNode[];
  /** How many files and folders have the query in their name. */
  matchCount(): number;
  /** 0 = no match here or below, 1 = something below matches, 2 = this one matches (always 2 without a query). */
  light(path: string): 0 | 1 | 2;
  focus(path: string): void;
  up(): void;
  setMode(mode: Mode): void;
  search(query: string): void;
  hover(path: string | null): void;
  pin(path: string | null): void;
  remove(path: string): boolean;
  undo(path: string): boolean;
  undoLast(): boolean;
  /** Puts everything back as it was (the card's script starts each round from here). */
  reset(): void;
  on(fn: (change: Change) => void): () => void;
}

export function createState(root: DiskNode): DiskState {
  let analysis = analyze(root);
  let focusPath = root.path;
  let mode: Mode = 'rings';
  let query = '';
  let trash: TrashItem[] = [];
  let hovered: string | null = null;
  let pinned: string | null = null;
  let hits = new Map<string, number>();
  const subs = new Set<(c: Change) => void>();
  const emit = (c: Change): void => subs.forEach((fn) => fn(c));

  const countHits = (): void => {
    hits = new Map();
    if (!query) return;
    const q = query.toLowerCase();
    analysis.root.eachAfter((n) => {
      const own = n.parent && n.data.name.toLowerCase().includes(q) ? 1 : 0;
      hits.set(n.data.path, own + (n.children?.reduce((s, c) => s + (hits.get(c.data.path) ?? 0), 0) ?? 0));
    });
  };
  const retree = (): void => {
    analysis = analyze(root);
    if (!find(root, focusPath)) focusPath = root.path;
    countHits();
  };
  const self: DiskState = {
    root,
    get analysis() {
      return analysis;
    },
    get focusPath() {
      return focusPath;
    },
    get mode() {
      return mode;
    },
    get query() {
      return query;
    },
    get trash() {
      return trash;
    },
    get freed() {
      return d3.sum(trash, (t) => t.size);
    },
    get shown() {
      return hovered ?? pinned;
    },
    focusNode: () => find(root, focusPath) ?? root,
    largest: (n) => d3.sort(self.focusNode().children ?? [], (a, b) => d3.descending(a.size, b.size)).slice(0, n),
    matchCount: () => (query ? (hits.get(root.path) ?? 0) : 0),
    light(path) {
      if (!query) return 2;
      const h = hits.get(path) ?? 0;
      if (h === 0) return 0;
      const own = analysis.byPath.get(path)?.data.name.toLowerCase().includes(query.toLowerCase());
      return own ? 2 : 1;
    },
    focus(path) {
      const n = find(root, path);
      if (!n?.children || path === focusPath) return;
      focusPath = path;
      pinned = null;
      emit('zoom');
    },
    up: () => self.focus(parentPath(focusPath)),
    setMode(m) {
      if (m === mode) return;
      mode = m;
      emit('mode');
    },
    search(q) {
      query = q.trim();
      countHits();
      emit('query');
    },
    hover(path) {
      if (path === hovered) return;
      hovered = path;
      emit('hover');
    },
    pin(path) {
      pinned = path;
      emit('hover');
    },
    remove(path) {
      const removed = remove(root, path);
      if (!removed) return false;
      trash = [{ path, name: removed.node.name, size: removed.node.size, dir: !!removed.node.children, removed }, ...trash];
      if (focusPath === path || focusPath.startsWith(`${path}/`)) focusPath = parentPath(path);
      if (hovered === path || pinned === path) hovered = pinned = null;
      retree();
      emit('tree');
      return true;
    },
    undo(path) {
      const item = trash.find((t) => t.path === path);
      if (!item) return false;
      // A folder that was deleted after something inside it comes back first.
      for (const t of trash) if (path.startsWith(`${t.path}/`)) self.undo(t.path);
      if (!restore(root, path, item.removed.node, item.removed.index)) return false;
      trash = trash.filter((t) => t !== item);
      retree();
      emit('tree');
      return true;
    },
    undoLast: () => (trash[0] ? self.undo(trash[0].path) : false),
    reset() {
      while (trash.length && self.undoLast());
      const was = mode;
      focusPath = root.path;
      mode = 'rings';
      query = '';
      hovered = pinned = null;
      retree();
      emit('tree');
      emit('zoom');
      if (was !== mode) emit('mode');
    },
    on(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
  return self;
}
