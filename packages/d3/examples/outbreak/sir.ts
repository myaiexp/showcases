// One day of an outbreak: infect susceptible contacts, then recover
export const S = 0;
export const I = 1;
export const R = 2;
export const V = 3;

export interface State {
  /** 0 susceptible, 1 infectious, 2 recovered, 3 vaccinated. */
  status: Uint8Array;
  /** Days spent infectious. */
  age: Uint8Array;
  day: number;
  /** The infections of the last day as [from, to], each along a link. */
  events: [number, number][];
}

export type Counts = [s: number, i: number, r: number, v: number];

const cache = new WeakMap<object, number[][]>();

function adjacency(n: number, links: [number, number][]): number[][] {
  let adj = cache.get(links);
  if (!adj) {
    adj = Array.from({ length: n }, () => []);
    for (const [a, b] of links) {
      adj[a]!.push(b);
      adj[b]!.push(a);
    }
    for (const list of adj) list.sort((a, b) => a - b);
    cache.set(links, adj);
  }
  return adj;
}

/** Everyone susceptible except the vaccinated (a 0/1 mask). */
export function initial(n: number, vaccinated?: ArrayLike<number>): State {
  const status = new Uint8Array(n);
  if (vaccinated) for (let i = 0; i < n; i++) if (vaccinated[i]) status[i] = V;
  return { status, age: new Uint8Array(n), day: 0, events: [] };
}

/** Makes a susceptible person infectious (a vaccinated or already-ill person stays as they are). */
export function infect(state: State, i: number): State {
  if (state.status[i] !== S) return state;
  const status = state.status.slice();
  status[i] = I;
  return { ...state, status, events: [] };
}

/**
 * Advances one day. Each infectious person infects each susceptible contact with probability p,
 * then, after `days` days of being infectious, recovers. Vaccinated people are never touched.
 */
export function step(state: State, links: [number, number][], p: number, days: number, rand: () => number): State {
  const n = state.status.length;
  const adj = adjacency(n, links);
  const status = state.status.slice();
  const age = state.age.slice();
  const events: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    if (state.status[i] !== I) continue;
    for (const j of adj[i] ?? []) {
      if (state.status[j] !== S || status[j] !== S) continue;
      if (rand() < p) {
        status[j] = I;
        age[j] = 0;
        events.push([i, j]);
      }
    }
  }
  for (let i = 0; i < n; i++) {
    if (state.status[i] !== I) continue;
    const a = (age[i] ?? 0) + 1;
    age[i] = a;
    if (a >= days) status[i] = R;
  }
  return { status, age, day: state.day + 1, events };
}

export function counts(state: State): Counts {
  const c: Counts = [0, 0, 0, 0];
  for (const s of state.status) c[s as 0 | 1 | 2 | 3]++;
  return c;
}

/** Per-day, per-contact transmission probability that gives this R0 (R0 = p x contacts x days). */
export const pFor = (r0: number, contacts: number, days: number): number => Math.min(1, r0 / (contacts * days));

/** Share of the town that must be immune for an outbreak to stop spreading. */
export const herdThreshold = (r0: number): number => (r0 > 1 ? 1 - 1 / r0 : 0);
