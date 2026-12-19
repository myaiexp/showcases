// Hedgerow's autopilot: stands defenders where the path is best covered, upgrades when rich, calls waves
import { DEFS, KINDS, MAX_LEVEL, type Kind } from './defenders.ts';
import { cost, upgradeCost } from './economy.ts';

export type Phase = 'prep' | 'wave' | 'break';

/** What a player (human or autopilot) can ask for in one tick. */
export interface Intent {
  place?: { kind: Kind; plot: number };
  upgrade?: number;
  sell?: number;
  next?: boolean;
  /** Fast-forward factor, 1 to 3. */
  ff?: number;
}

export interface PlotView {
  kind: Kind | null;
  level: number;
}

/** Read-only state the autopilot decides from. */
export interface View {
  seeds: number;
  phase: Phase;
  /** Seconds the current phase has run, in game time. */
  phaseTime: number;
  /** True while a placement is still flying in. */
  busy: boolean;
  preview: boolean;
  plots: PlotView[];
  /** Path length covered by each plot's range, per kind (level 0 range). */
  cov: Record<Kind, number[]>;
}

/** The order the autopilot adds defender kinds in (it cycles). */
export const PLAN: Kind[] = ['thorn', 'thorn', 'honey', 'thorn', 'gust', 'thorn', 'honey', 'gust'];

function bestPlot(v: View, kind: Kind): number {
  let best = -1;
  v.plots.forEach((p, i) => {
    if (p.kind === null && (best < 0 || v.cov[kind][i]! > v.cov[kind][best]!)) best = i;
  });
  return best;
}

/** The defender worth upgrading next: thorn bushes first, then the best covered. */
function upgradeTarget(v: View): number {
  let best = -1;
  let bestScore = -1;
  v.plots.forEach((p, i) => {
    if (p.kind === null || p.level >= MAX_LEVEL) return;
    const s = v.cov[p.kind][i]! + (p.kind === 'thorn' ? 400 : 0) - p.level * 250;
    if (s > bestScore) {
      bestScore = s;
      best = i;
    }
  });
  return best;
}

export function think(v: View): Intent {
  // Cards and the title loop run fast so a round fits the time a reader looks at it.
  const fast = v.preview ? 3 : 2;
  if (v.busy) return { ff: fast };
  const placed = v.plots.filter((p) => p.kind !== null).length;
  const levels = v.plots.reduce((n, p) => n + p.level, 0);
  const kind = PLAN[placed % PLAN.length]!;
  const spot = bestPlot(v, kind);
  const up = upgradeTarget(v);
  const upPrice = up >= 0 ? upgradeCost(v.plots[up]!.kind!, v.plots[up]!.level) : null;
  const canPlace = spot >= 0 && v.seeds >= cost(kind);
  const canUp = upPrice !== null && v.seeds >= upPrice;
  if (canPlace && (!canUp || levels * 1.5 <= placed)) return { place: { kind, plot: spot }, ff: fast };
  if (canUp) return { upgrade: up, ff: fast };
  const poorest = Math.min(...KINDS.map((k) => DEFS[k].cost));
  const waiting = v.phase !== 'wave' && v.phaseTime > (v.preview ? 1.2 : 2.5);
  // Nothing affordable and nothing flying in: send the next wave to earn more seeds.
  return { next: waiting && (placed > 0 || v.seeds >= poorest) || undefined, ff: fast };
}
