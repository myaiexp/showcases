// Disk Map: the file tree, with delete and restore that keep every folder's total in step
import type { Kind } from './kinds.ts';

export interface DiskNode {
  name: string;
  /** Slash path from the root, which is "~". */
  path: string;
  /** Bytes: a file's own size, or the sum of everything below a folder. */
  size: number;
  kind?: Kind;
  children?: DiskNode[];
}

export interface Removed {
  path: string;
  /** Position among its siblings, so a restore puts it back where it was. */
  index: number;
  node: DiskNode;
}

export const parentPath = (path: string): string => path.slice(0, path.lastIndexOf('/'));

/** The node at `path`, or null. */
export function find(root: DiskNode, path: string): DiskNode | null {
  const parts = path.split('/');
  if (parts[0] !== root.name) return null;
  let n = root;
  for (const part of parts.slice(1)) {
    const next = n.children?.find((c) => c.name === part);
    if (!next) return null;
    n = next;
  }
  return n;
}

/** The root and every folder on the way down to `path`'s parent. */
function ancestors(root: DiskNode, path: string): DiskNode[] {
  const out: DiskNode[] = [];
  const parts = path.split('/');
  let n: DiskNode | undefined = root;
  for (let i = 1; i < parts.length && n; i++) {
    out.push(n);
    n = n.children?.find((c) => c.name === parts[i]);
  }
  return out;
}

/** Takes the node at `path` out of the tree and subtracts its size from every folder above it. */
export function remove(root: DiskNode, path: string): Removed | null {
  const parent = find(root, parentPath(path));
  const index = parent?.children?.findIndex((c) => c.path === path) ?? -1;
  const node = parent?.children?.[index];
  if (!parent?.children || !node) return null;
  parent.children.splice(index, 1);
  for (const a of ancestors(root, path)) a.size -= node.size;
  return { path, index, node };
}

/** Puts `node` back under the folder of `path` (at `index`, or last) and adds its size upward. */
export function restore(root: DiskNode, path: string, node: DiskNode, index = Infinity): boolean {
  const parent = find(root, parentPath(path));
  if (!parent?.children || parent.children.some((c) => c.name === node.name)) return false;
  parent.children.splice(Math.min(index, parent.children.length), 0, node);
  for (const a of ancestors(root, path)) a.size += node.size;
  return true;
}

/** Fills every folder's size with the sum of its children, bottom up. Returns the node's size. */
export function totals(n: DiskNode): number {
  if (n.children) n.size = n.children.reduce((s, c) => s + totals(c), 0);
  return n.size;
}

export function countFiles(n: DiskNode): number {
  return n.children ? n.children.reduce((s, c) => s + countFiles(c), 0) : 1;
}
