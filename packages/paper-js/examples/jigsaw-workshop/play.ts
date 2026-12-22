// The game: pieces cut from the picture, drag with a tool, snap home, lock, win
import paper from 'paper';
import { seeded } from '@/random.ts';
import { buildArt, SCENE_H, SCENE_W, type Art } from './art.ts';
import { paintBoard } from './board.ts';
import { planLayout, type Plan } from './layout.ts';
import { makeCut } from './cut.ts';

export interface Piece {
  group: paper.Group;
  /** Where the piece sits when it is in place (the group's position then). */
  home: paper.Point;
  locked: boolean;
  tween: paper.Tween | null;
  row: number;
  col: number;
}

export interface Game {
  readonly pieces: readonly Piece[];
  /** Bumps whenever the pieces are rebuilt, so a running script can tell its pieces are gone. */
  readonly generation: number;
  readonly count: number;
  setCount(n: number): void;
  newPicture(): void;
  /** Scatters the loose pieces again; after a win it deals a fresh puzzle instead. */
  shuffle(): void;
  /** The loose piece under a scene point, or null. */
  pick(at: paper.Point): Piece | null;
  /** Re-lays the board for the current view size. */
  layout(): void;
}

const GRIDS: Record<number, [number, number]> = { 12: [3, 4], 24: [4, 6], 48: [6, 8] };

interface Options {
  count: number;
  preview: boolean;
  /** Height of the overlay bar at the top of the canvas in CSS px (0 in a card). */
  inset(): number;
  onChange(done: number, total: number): void;
}

export function createGame(scope: paper.PaperScope, opts: Options): Game {
  const { Group, Path, Color, Point, Tool, Rectangle } = paper;
  const view = scope.view;
  const board = new Group();
  const lockedLayer = new Group();
  // Locked pieces never move again: draw them to one cached bitmap while the loose ones are dragged.
  lockedLayer.buffered = true;
  const looseLayer = new Group();
  const fx = new Group();

  // Preview cards are small (zoom ~0.5), full views are sharp up to ~2 pixels per scene unit.
  const ppi = 72 * (opts.preview ? 1 : Math.min(2, Math.max(1.2, window.devicePixelRatio || 1) * 1.15));
  let pictureSeed = 1 + Math.floor(Math.random() * 1000);
  let mood = Math.floor(Math.random() * 3);
  let cutSeed = 1 + Math.floor(Math.random() * 100000);
  let art: Art = buildArt(pictureSeed, mood, ppi);
  let count = opts.count;
  let pieces: Piece[] = [];
  let generation = 0;
  let cell: [number, number] = [160, 160];
  let plan: Plan | null = null;
  let planKey = '';
  let grab: { piece: Piece; offset: paper.Point } | null = null;
  let sweepTween: paper.Tween | null = null;
  let fades: paper.Tween[] = [];
  const canvas = view.element;

  const doneCount = (): number => pieces.filter((p) => p.locked).length;
  const report = (): void => opts.onChange(doneCount(), pieces.length);

  function shadow(piece: Piece, on: boolean): void {
    const g = piece.group;
    if (!on) {
      g.shadowColor = null;
      return;
    }
    g.shadowColor = new Color(0.03, 0.02, 0.1, 0.55);
    g.shadowBlur = opts.preview ? 5 : 16;
    g.shadowOffset = new Point(0, opts.preview ? 4 : 8);
  }

  const RIM = new Color(1, 0.94, 0.82, 0.8);
  const SEAM = new Color(0.05, 0.03, 0.14, 0.5);
  /** Loose pieces wear a thin light rim (about a pixel and a half, whatever the zoom); locked ones a dark seam. */
  function rim(piece: Piece, loose: boolean): void {
    const seam = piece.group.lastChild as paper.Path;
    seam.strokeColor = loose ? RIM : SEAM;
    seam.strokeWidth = loose ? 2.8 / view.zoom : 1.6;
  }

  /** Sizes and places the board for the canvas as it is now; true when the arrangement changed. */
  function arrange(total: number): boolean {
    plan = planLayout({ width: view.viewSize.width, height: view.viewSize.height }, opts.inset(), total, cell);
    view.zoom = plan.zoom;
    view.center = plan.center;
    const changed = plan.key !== planKey;
    planKey = plan.key;
    return changed;
  }

  /** `at` moved so the whole piece stays inside the visible area, clear of the bar. */
  function inside(piece: Piece, at: paper.Point): paper.Point {
    const a = plan!.area;
    const b = piece.group.bounds;
    const fit = (v: number, lo: number, hi: number): number => (lo > hi ? (lo + hi) / 2 : Math.min(Math.max(v, lo), hi));
    return new Point(fit(at.x, a.left + b.width / 2, a.right - b.width / 2), fit(at.y, a.top + b.height / 2, a.bottom - b.height / 2));
  }

  function build(): void {
    generation++;
    grab = null;
    canvas.style.cursor = opts.preview ? '' : 'grab';
    for (const p of pieces) p.tween?.stop();
    lockedLayer.removeChildren();
    looseLayer.removeChildren();
    // Stop the sweep before removing it: a tweened item removed mid-tween unbalances the view's frame count.
    sweepTween?.stop();
    sweepTween = null;
    for (const t of fades.splice(0)) t.stop();
    fx.removeChildren();
    pieces = [];
    const [rows, cols] = GRIDS[count] ?? GRIDS[24]!;
    const cut = makeCut(rows, cols, SCENE_W, SCENE_H, ++cutSeed);
    cell = cut.cell;
    arrange(rows * cols);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const mask = new Path({ segments: cut.outline(r, c), closed: true, fillColor: new Color(0, 0, 0, 0) });
        // The same outline again as a faint seam, so pieces read as pieces.
        const seam = mask.clone({ insert: false });
        seam.fillColor = null;
        seam.strokeJoin = 'round';
        // One shared raster (a symbol) behind every mask: 48 pieces cost 48 clips, not 48 bitmaps.
        const group = new Group({ children: [mask, art.def.place(), seam], clipped: true, applyMatrix: false });
        looseLayer.addChild(group);
        const piece: Piece = { group, home: group.position.clone(), locked: false, tween: null, row: r, col: c };
        group.data.piece = piece;
        pieces.push(piece);
        rim(piece, true);
      }
    }
    scatter(false);
    paintBoard(board, view, art.def);
    report();
  }

  function scatter(animate: boolean): void {
    const loose = pieces.filter((p) => !p.locked && p !== grab?.piece);
    const spots = plan!.slots(loose.length, seeded(++cutSeed));
    loose.forEach((p, i) => {
      p.tween?.stop();
      const to = inside(p, spots[i]!);
      if (animate) p.tween = p.group.tweenTo({ position: to }, { duration: 450, easing: 'easeInOutCubic' });
      else p.group.position = to;
    });
  }

  function pick(at: paper.Point): Piece | null {
    for (let i = looseLayer.children.length - 1; i >= 0; i--) {
      const g = looseLayer.children[i]!;
      const piece = g.data.piece as Piece;
      // The mask is the group's first child, in the group's own coordinates.
      if (g.children[0]!.contains(g.globalToLocal(at))) return piece;
    }
    return null;
  }

  function celebrate(): void {
    const mask = new Path.Rectangle(new Rectangle(0, 0, SCENE_W, SCENE_H));
    const band = new Path.Rectangle({ point: [-220, -120], size: [170, SCENE_H + 240] });
    band.fillColor = new Color({
      gradient: { stops: [[new Color(1, 0.93, 0.78, 0), 0], [new Color(1, 0.93, 0.78, 0.6), 0.5], [new Color(1, 0.93, 0.78, 0), 1]], radial: false },
      origin: band.bounds.leftCenter,
      destination: band.bounds.rightCenter,
    });
    band.rotate(14);
    const sweep = new Group({ children: [mask, band], clipped: true });
    fx.addChild(sweep);
    // Hidden, not removed, when done: removing it inside its own then() stops every other tween (traps.md).
    // build() clears fx.
    sweepTween = band.tweenTo({ position: new Point(SCENE_W + 300, band.position.y) }, { duration: 1300, easing: 'easeInOutSine' });
    sweepTween.then(() => {
      sweep.visible = false;
      sweepTween = null;
    });
    // The seams melt away: the finished picture is whole.
    fades = pieces.map((p) => (p.group.lastChild as paper.Item).tweenTo({ opacity: 0 }, { duration: 900 }));
  }

  function drop(): void {
    if (!grab) return;
    const { piece } = grab;
    grab = null;
    canvas.style.cursor = opts.preview ? '' : 'grab';
    shadow(piece, false);
    const tol = Math.max(16, Math.min(...cell) * 0.24);
    if (piece.group.position.getDistance(piece.home) > tol) return;
    piece.locked = true;
    rim(piece, false);
    lockedLayer.addChild(piece.group);
    piece.tween = piece.group.tweenTo({ position: piece.home }, { duration: 170, easing: 'easeOutCubic' });
    report();
    if (doneCount() === pieces.length) celebrate();
  }

  const tool = new Tool();
  tool.onMouseDown = (e: paper.ToolEvent) => {
    const piece = pick(e.point);
    if (!piece) return;
    piece.tween?.stop();
    piece.group.bringToFront();
    shadow(piece, true);
    canvas.style.cursor = 'grabbing';
    grab = { piece, offset: piece.group.position.subtract(e.point) };
  };
  tool.onMouseDrag = (e: paper.ToolEvent) => {
    if (!grab) return;
    grab.piece.group.position = inside(grab.piece, e.point.add(grab.offset));
  };
  tool.onMouseUp = drop;

  build();
  return {
    get pieces() {
      return pieces;
    },
    get generation() {
      return generation;
    },
    get count() {
      return count;
    },
    setCount(n) {
      count = n;
      build();
    },
    newPicture() {
      art = buildArt(++pictureSeed, ++mood, ppi);
      build();
    },
    shuffle() {
      if (pieces.length > 0 && doneCount() === pieces.length) build();
      else scatter(true);
    },
    pick,
    layout() {
      const changed = arrange(pieces.length);
      paintBoard(board, view, art.def);
      for (const p of pieces) if (!p.locked) rim(p, true);
      // A new arrangement deals the loose pieces into the new tray; otherwise they stay where they are.
      if (changed && !grab) scatter(false);
      else for (const p of pieces) if (!p.locked) p.group.position = inside(p, p.group.position);
    },
  };
}
