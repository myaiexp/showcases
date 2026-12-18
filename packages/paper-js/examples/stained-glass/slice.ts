// Cutting panes along an infinite line with half-plane booleans
import paper from 'paper';

/** Smaller pieces (scene units squared) are slivers and are dropped. */
export const MIN_AREA = 260;
const REACH = 3000;

export interface Split {
  old: paper.PathItem;
  /** The piece on the left of the line (a to b), and the piece on the right; detached, unpainted. */
  parts: [paper.PathItem, paper.PathItem];
}

const areaOf = (p: paper.PathItem): number => Math.abs((p as paper.Path).area ?? 0);

/** A child path of a boolean result, or the result itself, each as its own detached item. */
function pieces(r: paper.PathItem): paper.PathItem[] {
  if (r instanceof paper.CompoundPath && r.children.length > 1) {
    const out = (r.children as paper.Path[]).map((c) => c.clone({ insert: false }));
    r.remove();
    return out;
  }
  return [r];
}

/**
 * Splits every pane that the line through `a` and `b` crosses into two. Panes the line misses,
 * or would only shave a sliver off, are left out of the result.
 */
export function slicePanes(panes: readonly paper.PathItem[], a: paper.Point, b: paper.Point): Split[] {
  const d = b.subtract(a);
  if (d.length < 1) return [];
  const dir = d.normalize(REACH);
  const side = new paper.Point(-dir.y, dir.x);
  const p0 = a.subtract(dir);
  const p1 = a.add(dir);
  const line = new paper.Path.Line({ from: p0, to: p1, insert: false });
  const half = new paper.Path({
    segments: [p0, p1, p1.add(side), p0.add(side)],
    closed: true,
    insert: false,
  });
  const out: Split[] = [];
  for (const pane of panes) {
    if (pane.getIntersections(line).length === 0) continue;
    const near = pane.intersect(half, { insert: false });
    const far = pane.subtract(half, { insert: false });
    const keep = (r: paper.PathItem): paper.PathItem | null => {
      const big = pieces(r).filter((p) => areaOf(p) >= MIN_AREA);
      return big.length === 1 ? (big[0] ?? null) : null;
    };
    const n = keep(near);
    const f = keep(far);
    if (n && f) out.push({ old: pane, parts: [n, f] });
  }
  return out;
}
