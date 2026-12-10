// The navmesh as a graph: a vertex per polygon node, Dijkstra over its links
import { getNodeByRef, NodeType, type NavMesh, type NodeRef, type Vec3 } from 'navcat';

export interface Graph {
  refs: NodeRef[];
  centre: Vec3[];
  index: Map<NodeRef, number>;
  /** neighbours of each vertex, by vertex number */
  edges: number[][];
}

/** Every allocated polygon node becomes a vertex at its centroid; every link becomes an edge. */
export function buildGraph(navMesh: NavMesh): Graph {
  const graph: Graph = { refs: [], centre: [], index: new Map(), edges: [] };
  for (const node of navMesh.nodes) {
    if (!node.allocated || node.type !== NodeType.POLY) continue;
    const tile = navMesh.tiles[node.tileId]!;
    const poly = tile.polys[node.polyIndex]!;
    const c: Vec3 = [0, 0, 0];
    for (const v of poly.vertices) {
      c[0] += tile.vertices[v * 3]! / poly.vertices.length;
      c[1] += tile.vertices[v * 3 + 1]! / poly.vertices.length;
      c[2] += tile.vertices[v * 3 + 2]! / poly.vertices.length;
    }
    graph.index.set(node.ref, graph.refs.length);
    graph.refs.push(node.ref);
    graph.centre.push(c);
  }
  graph.refs.forEach((ref) => {
    const out: number[] = [];
    for (const li of getNodeByRef(navMesh, ref)!.links) {
      const link = navMesh.links[li]!;
      const to = link.allocated ? graph.index.get(link.toNodeRef) : undefined;
      if (to !== undefined) out.push(to);
    }
    graph.edges.push(out);
  });
  return graph;
}

export interface Distances {
  dist: number[];
  /** the vertex to step to for the way back to the source, -1 at the source or when unreached */
  parent: number[];
}

/** Dijkstra from `source` with centroid-to-centroid distances, using a binary heap. */
export function dijkstra(graph: Graph, source: number): Distances {
  const n = graph.refs.length;
  const dist = new Array<number>(n).fill(Infinity);
  const parent = new Array<number>(n).fill(-1);
  const heap: [number, number][] = [[0, source]];
  dist[source] = 0;
  const push = (item: [number, number]): void => {
    heap.push(item);
    for (let i = heap.length - 1; i > 0; ) {
      const p = (i - 1) >> 1;
      if (heap[p]![0] <= heap[i]![0]) break;
      [heap[p], heap[i]] = [heap[i]!, heap[p]!];
      i = p;
    }
  };
  const pop = (): [number, number] => {
    const top = heap[0]!;
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ; ) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && heap[l]![0] < heap[m]![0]) m = l;
        if (r < heap.length && heap[r]![0] < heap[m]![0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i]!, heap[m]!];
        i = m;
      }
    }
    return top;
  };
  while (heap.length) {
    const [d, u] = pop();
    if (d > dist[u]!) continue;
    for (const v of graph.edges[u]!) {
      const a = graph.centre[u]!;
      const b = graph.centre[v]!;
      const nd = d + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (nd < dist[v]!) {
        dist[v] = nd;
        parent[v] = u;
        push([nd, v]);
      }
    }
  }
  return { dist, parent };
}
