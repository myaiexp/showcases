// The panes: adding, cutting, recolouring and undoing them
import paper from 'paper';
import { PALETTE, paintPane } from './light.ts';
import { slicePanes } from './slice.ts';
import { FIRST_CUTS, archPath } from './window.ts';

const UNDO_CAP = 20;
/** A cut that would leave more panes than this is refused. */
export const MAX_PANES = 80;

type Step =
  | { kind: 'cut'; removed: paper.PathItem[]; added: paper.PathItem[] }
  | { kind: 'hue'; item: paper.PathItem; from: number };

export interface Glass {
  readonly group: paper.Group;
  /** The window outline, in scene units. */
  readonly arch: paper.Path;
  /** Splits each pane the line crosses; true when anything split. */
  cut(a: paper.Point, b: paper.Point): boolean;
  /** Cycles the colour of the pane at `point`; true when one was hit. */
  tap(point: paper.Point): boolean;
  undo(): boolean;
  reset(): void;
  readonly canUndo: boolean;
  readonly count: number;
}

const hueOf = (p: paper.PathItem): number => (p.data as { hue: number }).hue;

export function createGlass(onChange: () => void, onFull: () => void = () => {}): Glass {
  const arch = archPath();
  const group = new paper.Group();
  const steps: Step[] = [];

  const add = (item: paper.PathItem, hue: number): void => {
    item.data = { hue };
    group.addChild(item);
    paintPane(item, hue);
  };

  /** A palette index not in `avoid` and, where possible, not worn by a pane touching `item`. */
  const pickHue = (item: paper.PathItem, avoid: number[]): number => {
    const worn = new Set(avoid);
    const box = item.bounds.expand(6);
    for (const other of group.children as paper.PathItem[])
      if (other !== item && other.bounds.intersects(box)) worn.add(hueOf(other));
    let free = PALETTE.map((_, i) => i).filter((i) => !worn.has(i));
    if (free.length === 0) free = PALETTE.map((_, i) => i).filter((i) => !avoid.includes(i));
    return free[Math.floor(Math.random() * free.length)] ?? 0;
  };

  const record = (s: Step): void => {
    steps.push(s);
    if (steps.length > UNDO_CAP) {
      const old = steps.shift();
      if (old?.kind === 'cut') for (const r of old.removed) r.remove();
    }
  };

  const apply = (a: paper.Point, b: paper.Point, capped = false): Step | null => {
    const splits = slicePanes(group.children as paper.PathItem[], a, b);
    if (splits.length === 0) return null;
    if (capped && group.children.length + splits.length > MAX_PANES) {
      for (const { parts } of splits) for (const p of parts) p.remove();
      onFull();
      return null;
    }
    const step: Step = { kind: 'cut', removed: [], added: [] };
    for (const { old, parts } of splits) {
      const hue = hueOf(old);
      old.remove();
      step.removed.push(old);
      add(parts[0], hue);
      add(parts[1], pickHue(parts[1], [hue]));
      step.added.push(parts[0], parts[1]);
    }
    return step;
  };

  const build = (): void => {
    group.removeChildren();
    const blank = arch.clone({ insert: false });
    add(blank, 2);
    for (const [from, to] of FIRST_CUTS) apply(new paper.Point(from), new paper.Point(to));
  };
  build();

  return {
    group,
    arch,
    cut(a, b) {
      const step = apply(a, b, true);
      if (!step) return false;
      record(step);
      onChange();
      return true;
    },
    tap(point) {
      const hit = group.hitTest(point, { fill: true, stroke: false });
      if (!hit) return false;
      const item = hit.item as paper.PathItem;
      const from = hueOf(item);
      record({ kind: 'hue', item, from });
      item.data = { hue: (from + 1) % PALETTE.length };
      paintPane(item, hueOf(item));
      onChange();
      return true;
    },
    undo() {
      const step = steps.pop();
      if (!step) return false;
      if (step.kind === 'hue') {
        step.item.data = { hue: step.from };
        paintPane(step.item, step.from);
      } else {
        for (const p of step.added) p.remove();
        for (const p of step.removed) group.addChild(p);
      }
      onChange();
      return true;
    },
    reset() {
      steps.length = 0;
      build();
      onChange();
    },
    get canUndo() {
      return steps.length > 0;
    },
    get count() {
      return group.children.length;
    },
  };
}
