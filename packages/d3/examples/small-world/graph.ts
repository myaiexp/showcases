// Small-world model: ring lattice, seeded smooth rewiring, shortest chains, separation and clustering
import * as d3 from 'd3';

export type Edge = [number, number];
export type Adjacency = number[][];

/** Ring lattice: each of `n` people knows their `k` nearest neighbours (k total, k / 2 each side). */
export function ring(n: number, k: number): Edge[] {
  const edges: Edge[] = [];
  for (let i = 0; i < n; i++) for (let j = 1; j <= Math.floor(k / 2); j++) edges.push([i, (i + j) % n]);
  return edges;
}

export const nodeCount = (edges: Edge[]): number => edges.reduce((m, [a, b]) => Math.max(m, a, b), -1) + 1;

export function adjacency(n: number, edges: Edge[]): Adjacency {
  const adj: Adjacency = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a]?.push(b);
    adj[b]?.push(a);
  }
  return adj;
}

/** Each edge's fixed draw: it is rewired once p passes `u`, to the first valid person from `start` on. */
function draws(edges: Edge[], n: number, seed: number): { u: number; start: number }[] {
  const rand = d3.randomLcg(seed);
  return edges.map(() => ({ u: rand(), start: Math.floor(rand() * n) }));
}

/**
 * Moves the second end of each edge to another person with probability p. Each edge has a fixed draw
 * from the seed: it is rewired once p passes `u`, to the first person from its own start that is not a
 * self-loop, not a lattice link, and not already taken by an edge with a lower `u`. Edges are settled
 * in ascending `u`, and every edge with a lower `u` is rewired whenever this one is, so a shortcut's
 * target depends only on a fixed set of edges: raising p only adds shortcuts, never moves one. (An edge
 * with no valid person left stays put.) Edge order and count are kept.
 */
export function rewire(edges: Edge[], p: number, seed: number, n = nodeCount(edges)): Edge[] {
  const d = draws(edges, n, seed);
  const key = (a: number, b: number): number => (a < b ? a * n + b : b * n + a);
  const taken = new Set<number>(edges.map(([a, b]) => key(a, b)));
  const out = edges.map(([a, b]): Edge => [a, b]);
  const order = d3.range(edges.length).sort((x, y) => (d[x]?.u ?? 1) - (d[y]?.u ?? 1) || x - y);
  for (const e of order) {
    const { u, start } = d[e] ?? { u: 1, start: 0 };
    if (u >= p) break;
    const a = edges[e]?.[0] ?? 0;
    for (let t = 0; t < n; t++) {
      const c = (start + t) % n;
      if (c === a || taken.has(key(a, c))) continue;
      taken.add(key(a, c));
      out[e] = [a, c];
      break;
    }
  }
  return out;
}

/** The rewiring probabilities at which each edge flips, ascending: the k-th is where k shortcuts exist. */
export function thresholds(edges: Edge[], seed: number, n = nodeCount(edges)): number[] {
  return d3.sort(draws(edges, n, seed).map((x) => x.u));
}

/** Breadth-first distances from `from` (-1 where unreachable). */
export function distances(adj: Adjacency, from: number): number[] {
  const dist: number[] = adj.map(() => -1);
  dist[from] = 0;
  const queue = [from];
  for (let h = 0; h < queue.length; h++) {
    const v = queue[h] ?? 0;
    for (const w of adj[v] ?? []) {
      if (dist[w] === -1) {
        dist[w] = (dist[v] ?? 0) + 1;
        queue.push(w);
      }
    }
  }
  return dist;
}

/** A shortest chain of people from a to b, both included ([] when they are not connected). */
export function shortestPath(adj: Adjacency, a: number, b: number): number[] {
  const parent: number[] = adj.map(() => -2);
  parent[a] = -1;
  const queue = [a];
  for (let h = 0; h < queue.length && parent[b] === -2; h++) {
    const v = queue[h] ?? 0;
    for (const w of adj[v] ?? []) {
      if (parent[w] === -2) {
        parent[w] = v;
        queue.push(w);
      }
    }
  }
  if (parent[b] === -2) return [];
  const path: number[] = [];
  for (let v = b; v !== -1; v = parent[v] ?? -1) path.push(v);
  return path.reverse();
}

/** Mean shortest-path length over all connected ordered pairs. */
export function avgPathLength(adj: Adjacency): number {
  let sum = 0;
  let count = 0;
  for (let i = 0; i < adj.length; i++) {
    for (const d of distances(adj, i)) {
      if (d > 0) {
        sum += d;
        count++;
      }
    }
  }
  return count ? sum / count : 0;
}

/** Mean local clustering: the share of a person's friend pairs who are friends (0 below two friends). */
export function clustering(adj: Adjacency): number {
  const local = adj.map((friends) => {
    const d = friends.length;
    if (d < 2) return 0;
    const set = new Set(friends);
    let links = 0;
    for (const u of friends) for (const w of adj[u] ?? []) if (set.has(w)) links++;
    return links / (d * (d - 1));
  });
  return d3.mean(local) ?? 0;
}

export interface Network {
  edges: Edge[];
  adj: Adjacency;
  L: number;
  C: number;
  rewired: number;
}

/** The network at rewiring probability p, with its own separation and clustering. */
export function network(n: number, k: number, p: number, seed: number): Network {
  const base = ring(n, k);
  const edges = rewire(base, p, seed, n);
  const adj = adjacency(n, edges);
  const rewired = edges.reduce((s, [, b], e) => s + (b !== base[e]?.[1] ? 1 : 0), 0);
  return { edges, adj, L: avgPathLength(adj), C: clustering(adj), rewired };
}

export interface CurvePoint {
  p: number;
  L: number;
  C: number;
}

export const logSpace = (lo: number, hi: number, count: number): number[] =>
  d3.range(count).map((i) => Math.exp(Math.log(lo) + ((Math.log(hi) - Math.log(lo)) * i) / (count - 1)));

/** L(p)/L(0) and C(p)/C(0) at each p, averaged over the seeds. */
export function ensemble(n: number, k: number, ps: number[], seeds: number[]): CurvePoint[] {
  const ring0 = network(n, k, 0, 0);
  return ps.map((p) => {
    const nets = seeds.map((s) => network(n, k, p, s));
    return {
      p,
      L: (d3.mean(nets, (x) => x.L) ?? 0) / ring0.L,
      C: (d3.mean(nets, (x) => x.C) ?? 0) / ring0.C,
    };
  });
}
