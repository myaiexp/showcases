// The folded wedge: a 30-degree sector of paper, its cuts, undo history and falling scraps
import paper from 'paper';

/** Length of the wedge in project units; the flake is twice this across. */
export const RADIUS = 250;
/** Half the wedge's angle in degrees: twelve wedges of 2 x 15 make the flake. */
export const HALF_ANGLE = 15;
const MAX_UNDO = 20;
/** Smallest scrap or remainder, in square units, that still counts as a cut. */
const MIN_AREA = 30;

export type Blank = 'arc' | 'point';

export interface Wedge {
  /** The folded pose: apex at the bottom, pointing up (placed by `placeAt`). */
  readonly group: paper.Group;
  /** The paper as it is now (a Path, or a CompoundPath once it has holes). */
  readonly item: paper.PathItem;
  readonly color: string;
  readonly canUndo: boolean;
  /** Cuts `shape` (in wedge coordinates) out of the paper; false when nothing would change. */
  cut(shape: paper.PathItem): boolean;
  undo(): void;
  /** Starts again from a blank: `arc` has a round rim, `point` a trimmed one. */
  reset(blank?: Blank): void;
  recolor(hex: string): void;
  toLocal(p: paper.Point): paper.Point;
  toProject(p: paper.Point): paper.Point;
}

/** Net area of a Path or CompoundPath (both have `area`; PathItem's typings omit it). */
const area = (item: paper.PathItem): number => Math.abs((item as paper.Path).area);

function sector(color: string, blank: Blank): paper.Path {
  const a = (HALF_ANGLE * Math.PI) / 180;
  const path = new paper.Path({ insert: false });
  path.moveTo(new paper.Point(0, 0));
  if (blank === 'point') {
    // Fold edges stop short of the rim and meet at a point on the axis: a snowflake blank.
    const r = RADIUS * 0.62;
    path.lineTo(new paper.Point(r * Math.cos(a), -r * Math.sin(a)));
    path.lineTo(new paper.Point(RADIUS, 0));
    path.lineTo(new paper.Point(r * Math.cos(a), r * Math.sin(a)));
  } else {
    path.lineTo(new paper.Point(RADIUS * Math.cos(a), -RADIUS * Math.sin(a)));
    path.arcTo(new paper.Point(RADIUS, 0), new paper.Point(RADIUS * Math.cos(a), RADIUS * Math.sin(a)));
  }
  path.closePath();
  style(path, color);
  return path;
}

function style(item: paper.PathItem, color: string): void {
  item.fillColor = new paper.Color(color);
  item.strokeColor = new paper.Color(0.08, 0.2, 0.36, 0.28);
  item.strokeWidth = 1;
}

export function createWedge(fx: paper.Group, color: string, onChange: () => void, preview: boolean, start: Blank): Wedge {
  const { Group, Point } = paper;
  const group = new Group({ applyMatrix: false, pivot: new Point(0, 0) });
  let paperColor = color;
  let item: paper.PathItem = sector(paperColor, start);
  group.addChild(item);
  let history: string[] = [];

  const shade = (it: paper.PathItem): void => {
    it.shadowColor = new paper.Color(0, 0.03, 0.1, 0.55);
    it.shadowBlur = preview ? 6 : 16;
    it.shadowOffset = new Point(3, 5);
  };
  shade(item);

  const spent: paper.Group[] = [];
  const sweep = (): void => void spent.splice(0).forEach((g) => g.remove());

  /** A scrap drops out of the paper, turns and fades, then is removed. */
  function fall(scrap: paper.PathItem): void {
    sweep();
    scrap.transform(group.matrix);
    scrap.shadowColor = null;
    const holder = new Group({ applyMatrix: false, children: [scrap], parent: fx });
    const drift = (Math.random() - 0.5) * 90;
    holder
      .tween(
        { position: holder.position.clone(), rotation: 0, opacity: 1 },
        { position: holder.position.add(new Point(drift, 190)), rotation: (Math.random() - 0.5) * 110, opacity: 0 },
        { duration: 900, easing: 'easeInQuad' },
      )
      // Not removed here: removing an item inside its own tween's callback unbalances the view's
      // frame-item count, and every other tween stops. Swept on the next cut instead.
      .then(() => spent.push(holder));
  }

  const wedge: Wedge = {
    group,
    get item() {
      return item;
    },
    get color() {
      return paperColor;
    },
    get canUndo() {
      return history.length > 0;
    },
    cut(shape) {
      const scrap = item.intersect(shape, { insert: false });
      const next = item.subtract(shape, { insert: false });
      if (area(scrap) < MIN_AREA || next.isEmpty() || area(next) < MIN_AREA) {
        scrap.remove();
        next.remove();
        return false;
      }
      history.push(item.exportJSON({ asString: true }));
      if (history.length > MAX_UNDO) history.shift();
      item.remove();
      item = next;
      group.addChild(next);
      fall(scrap);
      onChange();
      return true;
    },
    undo() {
      const json = history.pop();
      if (!json) return;
      item.remove();
      item = group.importJSON(json) as paper.PathItem;
      style(item, paperColor);
      shade(item);
      onChange();
    },
    reset(blank = start) {
      sweep();
      item.remove();
      item = sector(paperColor, blank);
      shade(item);
      group.addChild(item);
      history = [];
      onChange();
    },
    recolor(hex) {
      paperColor = hex;
      item.fillColor = new paper.Color(hex);
      onChange();
    },
    toLocal: (p) => group.globalToLocal(p),
    toProject: (p) => group.localToGlobal(p),
  };
  return wedge;
}
