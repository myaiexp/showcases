// The static chart: depth bands, shoal and land, height contours and river, from offsets of the coarse polygon
import paper from 'paper';
import { HEIGHTS, INK, LAND, RIVER, SEA_BANDS, SEA_INK, SHOAL } from './palette.ts';
import type { Island } from './island.ts';

/** The paths of an offset result: a Path is itself, a CompoundPath gives its children. */
export function pieces(item: paper.PathItem): paper.Path[] {
  if (item instanceof paper.CompoundPath) return item.children.filter((c): c is paper.Path => c instanceof paper.Path);
  return item instanceof paper.Path ? [item] : [];
}

/** The child with the most area: what a label can follow when an offset split into pieces. */
export function largest(item: paper.PathItem): paper.Path | null {
  let best: paper.Path | null = null;
  for (const p of pieces(item)) if (!best || Math.abs(p.area) > Math.abs(best.area)) best = p;
  return best;
}

/** One offset of the coarse polygon, smoothed for display; null when it throws or vanishes. */
function ring(coarse: paper.Path, distance: number): paper.PathItem | null {
  try {
    const result = coarse.offset(distance, { join: 'bevel', insert: false });
    const live = pieces(result).filter((p) => p.segments.length > 2 && Math.abs(p.area) > 40);
    if (!live.length) return null;
    for (const p of pieces(result)) p.smooth({ type: 'catmull-rom', factor: 0.5 });
    return result;
  } catch {
    return null;
  }
}

function paint(item: paper.PathItem, fill: string | null, stroke: string, width: number, alpha = 1): paper.PathItem {
  item.fillColor = fill ? new paper.Color(fill) : null;
  item.strokeColor = new paper.Color(stroke);
  item.strokeColor.alpha = alpha;
  item.strokeWidth = width;
  item.strokeJoin = 'round';
  return item;
}

export interface Chart {
  group: paper.Group;
  /** Inland contour rings, outermost first (the largest piece of each); fills in as steps run. */
  rings: paper.Path[];
  /** The offsets, one per step (each costs tens of ms): the caller spreads them over frames. */
  steps: (() => void)[];
}

/**
 * Builds the static chart for one island, to sit in a buffered group. Every layer has its slot in
 * the group up front, so the offsets can be computed one step at a time in any order of arrival.
 */
export function paintChart(island: Island): Chart {
  const group = new paper.Group();
  const { coarse } = island;
  const slot = (): paper.Group => {
    const g = new paper.Group({ insert: false });
    group.addChild(g);
    return g;
  };
  const rings: paper.Path[] = [];
  const steps: (() => void)[] = [];
  const sea = SEA_BANDS.map(([distance, fill]) => ({ slot: slot(), distance, fill }));
  const shoalSlot = slot();
  const landSlot = slot();
  const heights = HEIGHTS.map(([distance, fill]) => ({ slot: slot(), distance, fill }));
  const riverSlot = slot();
  // Water: deepest band first, so each shallower one sits on the last.
  for (const { slot: into, distance, fill } of sea) {
    steps.push(() => {
      const band = ring(coarse, distance);
      if (band) into.addChild(paint(band, fill, SEA_INK, 0.7, 0.55));
    });
  }
  steps.push(() => {
    const shoal = ring(coarse, SHOAL[0]);
    if (!shoal) return;
    paint(shoal, SHOAL[1], '#8a7440', 0.9);
    shoal.dashArray = [1.2, 3];
    shoalSlot.addChild(shoal);
  });
  // Land: the smoothed coast, then each height band inside the one before.
  landSlot.addChild(paint(island.coast.clone({ insert: false }), LAND, INK, 1.5));
  let previous = coarse.bounds.width * coarse.bounds.height;
  let inverted = false;
  for (const { slot: into, distance, fill } of heights) {
    steps.push(() => {
      const band = inverted ? null : ring(coarse, distance);
      if (!band) return;
      const area = band.bounds.width * band.bounds.height;
      // A shrunk polygon that grows, or leaves the coast, has turned inside out: stop there.
      if (!coarse.bounds.expand(2).contains(band.bounds) || area >= previous * 0.98) {
        inverted = true;
        return;
      }
      previous = area;
      into.addChild(paint(band, fill, '#5c5a34', 0.8));
      const main = largest(band);
      if (main) rings.push(main);
    });
  }
  if (island.river) {
    const water = island.river.clone({ insert: false });
    water.strokeColor = new paper.Color(RIVER);
    water.strokeWidth = 2.2;
    water.strokeCap = 'round';
    riverSlot.addChild(water);
  }
  return { group, rings, steps };
}
