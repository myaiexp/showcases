// Seeded sample graphs for the force examples
import * as d3 from 'd3';

export interface GNode extends d3.SimulationNodeDatum {
  id: string;
  group: number;
  r: number;
}
export interface GLink extends d3.SimulationLinkDatum<GNode> {
  source: string | GNode;
  target: string | GNode;
}

export const groupColors = ['#4c9be8', '#e9c46a', '#4cc9a0', '#e76f51', '#b48ead', '#f4a261'];

/** `groups` clusters of about `per` nodes each, a tree inside each cluster plus a few links between clusters. */
export function clusteredGraph(groups = 4, per = 12, seed = 3): { nodes: GNode[]; links: GLink[] } {
  const rnd = d3.randomLcg(seed);
  const nodes: GNode[] = [];
  const links: GLink[] = [];
  for (let g = 0; g < groups; g++) {
    const start = nodes.length;
    for (let i = 0; i < per; i++) {
      nodes.push({ id: `${g}-${i}`, group: g, r: 3 + Math.floor(rnd() * 4) });
      if (i > 0) links.push({ source: `${g}-${i}`, target: `${g}-${Math.floor(rnd() * i)}` });
      if (i > 3 && rnd() < 0.25) links.push({ source: `${g}-${i}`, target: `${g}-${Math.floor(rnd() * i)}` });
    }
    if (g > 0) links.push({ source: nodes[start]!.id, target: nodes[Math.floor(rnd() * start)]!.id });
  }
  return { nodes, links };
}

/** `n` loose particles in `groups` categories, radius 3-10, positions unset (the simulation phyllotaxis). */
export function particles(n = 80, groups = 3, seed = 9): GNode[] {
  const rnd = d3.randomLcg(seed);
  return d3.range(n).map((i) => ({ id: String(i), group: Math.floor(rnd() * groups), r: 3 + rnd() * 7 }));
}
