// The D3 API index as hierarchies with module colours
import * as d3 from 'd3';
import { apiOutline, apiTree, type ApiNode } from './api.ts';

export type Outline = ReturnType<typeof apiOutline>;

/** Modules → topics, each leaf `size` = symbols documented. Summed values are symbol counts. */
export function outline(): d3.HierarchyNode<Outline> {
  return d3.hierarchy(apiOutline()).sum((d) => d.size ?? 0);
}

/** The whole index including every symbol: d3 → module → topic → symbol, all unsummed. */
export function fullTree(): d3.HierarchyNode<ApiNode> {
  return d3.hierarchy(apiTree());
}

const modules = apiOutline().children?.map((c) => c.name) ?? [];
const scale = d3.scaleSequential(d3.interpolateRainbow).domain([0, modules.length]);

/** A colour for the module a node sits under; white for the root. */
export function moduleColor<T extends { name: string }>(node: d3.HierarchyNode<T>): string {
  const mod = node.depth === 0 ? undefined : node.ancestors().at(-2)?.data.name;
  return mod ? scale(modules.indexOf(mod)) : '#e8eef7';
}
