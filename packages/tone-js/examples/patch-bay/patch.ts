// The patch model: cables between jacks, which connections are allowed, and which nodes they join
import { MODULES, moduleDef, type ModuleId } from './modules.ts';

/** A cable runs from an output jack ('vco1.out') to an input jack ('vcf.cut'). */
export interface Cable {
  from: string;
  to: string;
}
export type Patch = readonly Cable[];

export type Refusal = 'unknown' | 'direction' | 'duplicate' | 'loop';
export type Verdict = { ok: true } | { ok: false; reason: Refusal };

export interface Jack {
  id: string;
  module: ModuleId;
  dir: 'in' | 'out';
  cv: boolean;
}

export const JACKS: readonly Jack[] = MODULES.flatMap((m) => [
  ...(m.hasOut ? [{ id: `${m.id}.out`, module: m.id, dir: 'out' as const, cv: false }] : []),
  ...m.inputs.map((i) => ({ id: `${m.id}.${i.id}`, module: m.id, dir: 'in' as const, cv: i.cv })),
]);
const byId = new Map(JACKS.map((j) => [j.id, j]));
export const jackOf = (id: string): Jack | undefined => byId.get(id);

/** The most a signal leaving the Delay can swing, so a loop through it saturates instead of running away. */
export const SOFT_CEIL = 0.5;
/** Soft clip for the Delay's output: unity gain near 0, tanh-curved towards +-SOFT_CEIL, odd and monotonic. */
export const softClip = (x: number): number => SOFT_CEIL * Math.tanh(x / SOFT_CEIL);

/** True when joining `from` to `to` would add a loop that never passes through the Delay. */
function closesDelayFreeLoop(patch: Patch, from: ModuleId, to: ModuleId): boolean {
  if (from === 'delay' || to === 'delay') return false; // any loop through this cable runs through the Delay
  if (from === to) return true;
  const seen = new Set<ModuleId>([to]);
  const queue: ModuleId[] = [to];
  while (queue.length) {
    const at = queue.shift()!;
    for (const c of patch) {
      const a = jackOf(c.from)!.module;
      if (a !== at) continue;
      const b = jackOf(c.to)!.module;
      if (b === 'delay' || seen.has(b)) continue;
      if (b === from) return true;
      seen.add(b);
      queue.push(b);
    }
  }
  return false;
}

/** Whether a cable from output jack `from` to input jack `to` may be added to `patch`. */
export function canConnect(patch: Patch, from: string, to: string): Verdict {
  const a = jackOf(from);
  const b = jackOf(to);
  if (!a || !b) return { ok: false, reason: 'unknown' };
  if (a.dir !== 'out' || b.dir !== 'in') return { ok: false, reason: 'direction' };
  if (patch.some((c) => c.from === from && c.to === to)) return { ok: false, reason: 'duplicate' };
  if (closesDelayFreeLoop(patch, a.module, b.module)) return { ok: false, reason: 'loop' };
  return { ok: true };
}

/** Puts the two jacks in output, input order whichever way the player dragged; null if they are not an out/in pair. */
export function orient(a: string, b: string): Cable | null {
  const ja = jackOf(a);
  const jb = jackOf(b);
  if (!ja || !jb || ja.dir === jb.dir) return null;
  return ja.dir === 'out' ? { from: a, to: b } : { from: b, to: a };
}

export const withCable = (patch: Patch, c: Cable): Patch => [...patch, c];
export const withoutCable = (patch: Patch, c: Cable): Patch => patch.filter((x) => x.from !== c.from || x.to !== c.to);
export const cablesAt = (patch: Patch, jack: string): Cable[] => patch.filter((c) => c.from === jack || c.to === jack);

/** Builds a patch from jack pairs, refusing any that canConnect would; throws on a bad preset. */
export function patchOf(pairs: readonly (readonly [string, string])[]): Patch {
  let p: Patch = [];
  for (const [from, to] of pairs) {
    const v = canConnect(p, from, to);
    if (!v.ok) throw new Error(`bad cable ${from} -> ${to}: ${v.reason}`);
    p = withCable(p, { from, to });
  }
  return p;
}

/** The node a cable's source is taken from: the module's own output node. */
export const sourceKey = (from: string): string => jackOf(from)!.module;
/** The node a cable lands on: the module itself for an audio input, the amount stage for a CV input. */
export function targetKey(to: string): string {
  const j = jackOf(to)!;
  return j.cv ? to : j.module;
}

export interface Link {
  src: string;
  dst: string;
}
/** The (source node, destination node) pairs the engine connects for a patch. */
export function resolve(patch: Patch): Link[] {
  return patch.map((c) => ({ src: sourceKey(c.from), dst: targetKey(c.to) }));
}

/** How many cables land on each CV input's amount stage: an unused one is held at 0. */
export function cvLoad(patch: Patch): Map<string, number> {
  const n = new Map<string, number>();
  for (const l of resolve(patch)) if (l.dst.includes('.')) n.set(l.dst, (n.get(l.dst) ?? 0) + 1);
  return n;
}

export const titleOf = (j: string): string => moduleDef(jackOf(j)!.module).title;
