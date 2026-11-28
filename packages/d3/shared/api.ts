// D3's API index (docs/api.md) as a tree: modules, topics, documented symbols

/**
 * The docs' API index lists every documented symbol under its module (`## d3-array`) and,
 * for the larger modules, a topic (`### Bin`), each with a one-line description:
 *   * [*bin*.value](./d3-array/bin.md#bin_value) - specify a value accessor for each sample.
 * Parsed here into a plain nested object, ready for `d3.hierarchy`. A module with no topics
 * holds its symbols directly. Bundled as text: no fetch.
 */
import source from '../docs/repo/docs/api.md?raw';

export interface ApiNode {
  name: string;
  /** "root", "module", "topic" or "symbol". */
  kind: 'root' | 'module' | 'topic' | 'symbol';
  /** The symbol's one-line description (symbols only). */
  description?: string;
  children?: ApiNode[];
}

function parse(md: string): ApiNode {
  const root: ApiNode = { name: 'd3', kind: 'root', children: [] };
  let mod: ApiNode | null = null;
  let parent: ApiNode | null = null;
  for (const line of md.split('\n')) {
    const h2 = /^## \[([^\]]+)\]/.exec(line);
    const h3 = /^### \[([^\]]+)\]/.exec(line);
    const item = /^\* \[([^\]]+)\]\([^)]*\)(?: - (.*))?$/.exec(line);
    if (h2?.[1]) {
      mod = { name: h2[1], kind: 'module', children: [] };
      root.children?.push(mod);
      parent = mod;
    } else if (h3?.[1] && mod) {
      parent = { name: h3[1], kind: 'topic', children: [] };
      mod.children?.push(parent);
    } else if (item?.[1] && parent) {
      const name = item[1].replace(/\*/g, '').replace(/^d3\./, '');
      parent.children?.push({ name, kind: 'symbol', description: (item[2] ?? '').replace(/\.$/, '') });
    }
  }
  return root;
}

const tree = parse(source);

/** A fresh copy of the whole index: d3 → 30 modules → topics → 1,117 symbols. */
export function apiTree(): ApiNode {
  return structuredClone(tree);
}

/** Modules and topics only (no symbols), each with `size` = how many symbols it documents. */
export function apiOutline(): ApiNode & { size?: number } {
  const strip = (n: ApiNode): ApiNode & { size?: number } => {
    const kids = (n.children ?? []).filter((c) => c.kind !== 'symbol');
    const own = (n.children ?? []).filter((c) => c.kind === 'symbol').length;
    if (kids.length === 0) return { name: n.name, kind: n.kind, size: own };
    return { name: n.name, kind: n.kind, children: kids.map(strip) };
  };
  return strip(tree);
}
