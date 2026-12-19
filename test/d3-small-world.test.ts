// Small World: tests for the ring lattice, the seeded rewiring, shortest chains and the small-world effect
import { describe, expect, it } from 'vitest';
import {
  adjacency,
  avgPathLength,
  clustering,
  ensemble,
  logSpace,
  network,
  nodeCount,
  rewire,
  ring,
  shortestPath,
  thresholds,
  type Edge,
} from '../packages/d3/examples/small-world/graph.ts';

const d3Range = (a: number, b: number): number[] => Array.from({ length: b - a }, (_, i) => a + i);
const key = (a: number, b: number): string => (a < b ? `${a}-${b}` : `${b}-${a}`);

describe('ring lattice', () => {
  it('has n * k / 2 edges and clustering 0.5 for k = 4', () => {
    const edges = ring(60, 4);
    expect(edges).toHaveLength(120);
    expect(clustering(adjacency(60, edges))).toBeCloseTo(0.5, 10);
  });
  it('gives every person k friends', () => {
    for (const friends of adjacency(60, ring(60, 4))) expect(friends).toHaveLength(4);
  });
});

describe('shortest paths', () => {
  it('goes 5 steps from 0 to 5 on ring(10, 2)', () => {
    const adj = adjacency(10, ring(10, 2));
    const path = shortestPath(adj, 0, 5);
    expect(path).toHaveLength(6);
    expect(path[0]).toBe(0);
    expect(path[5]).toBe(5);
    for (let i = 1; i < path.length; i++) expect(adj[path[i - 1] ?? 0]).toContain(path[i]);
  });
  it('takes the short way round and handles a person to themselves', () => {
    const adj = adjacency(10, ring(10, 2));
    expect(shortestPath(adj, 0, 8)).toHaveLength(3);
    expect(shortestPath(adj, 3, 3)).toEqual([3]);
  });
  it('returns [] when two people are not connected', () => {
    expect(shortestPath(adjacency(4, [[0, 1]]), 0, 3)).toEqual([]);
  });
  it('averages about 7.9 steps on ring(60, 4)', () => {
    expect(avgPathLength(adjacency(60, ring(60, 4)))).toBeCloseTo(7.881, 2);
  });
});

describe('rewiring', () => {
  const base = ring(60, 4);
  it('keeps the edge count, with no self-loops or duplicates, at every p', () => {
    for (const p of [0, 0.001, 0.05, 0.3, 0.7, 1]) {
      const edges = rewire(base, p, 11);
      expect(edges).toHaveLength(base.length);
      const seen = new Set<string>();
      for (const [a, b] of edges) {
        expect(a).not.toBe(b);
        seen.add(key(a, b));
      }
      expect(seen.size).toBe(edges.length);
    }
  });
  it('leaves the ring alone at p = 0 and is deterministic', () => {
    expect(rewire(base, 0, 11)).toEqual(base);
    expect(rewire(base, 0.2, 11)).toEqual(rewire(base, 0.2, 11));
    expect(rewire(base, 0.2, 11)).not.toEqual(rewire(base, 0.2, 12));
  });
  it('changes smoothly: raising p mostly adds rewirings and keeps earlier ones', () => {
    const changed = (edges: Edge[]): number => edges.filter(([, b], e) => b !== base[e]?.[1]).length;
    let last = 0;
    for (const p of [0.01, 0.02, 0.05, 0.1, 0.3, 0.6, 1]) {
      const c = changed(rewire(base, p, 11));
      expect(c).toBeGreaterThanOrEqual(last);
      last = c;
    }
    const low = rewire(base, 0.1, 11);
    const high = rewire(base, 0.3, 11);
    const same = low.filter((e, i) => e[1] === high[i]?.[1]).length;
    const moved = low.filter((e, i) => e[1] !== base[i]?.[1]).length;
    expect(same).toBeGreaterThanOrEqual(moved * 0.8);
  });
  it('never moves a shortcut once it is placed as p rises', () => {
    for (const seed of [1, 2, 3, 11, 12, 99]) {
      const ps = d3Range(0, 41).map((i) => i / 40);
      let prev = rewire(base, 0, seed);
      for (const p of ps) {
        const cur = rewire(base, p, seed);
        prev.forEach((e, i) => {
          if (e[1] !== base[i]?.[1]) expect(cur[i]).toEqual(e);
        });
        prev = cur;
      }
    }
  });
  it('reports where the k-th shortcut appears', () => {
    const t = thresholds(base, 11);
    expect(t).toHaveLength(120);
    const net = network(60, 4, (t[2] ?? 0) * 1.0001, 11);
    expect(net.rewired).toBe(3);
    expect(nodeCount(net.edges)).toBe(60);
  });
});

describe('the small-world effect', () => {
  const ps = logSpace(1e-4, 1, 14);
  const curve = ensemble(60, 4, ps, [1, 2, 3]);
  it('starts at 1 and 1', () => {
    expect(curve[0]?.L).toBeGreaterThan(0.97);
    expect(curve[0]?.C).toBeGreaterThan(0.99);
  });
  it('separation collapses while clustering holds, then clustering follows', () => {
    const mid = curve.find((c) => c.p > 0.04);
    expect(mid?.L).toBeLessThan(0.6);
    expect(mid?.C).toBeGreaterThan(0.8);
    const end = curve[curve.length - 1];
    expect(end?.C).toBeLessThan(0.3);
    expect(end?.L).toBeLessThan(0.6);
  });
});
