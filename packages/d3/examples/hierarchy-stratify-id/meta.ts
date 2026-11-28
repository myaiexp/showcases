// d3 example: stratify from a flat table
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "stratify from a flat table",
  summary: "d3.stratify turns rows with an id and a parentId into a hierarchy. The rows of D3's API index are listed and the tree grows as each row is read: stratify().id(...).parentId(...) is re-run on the rows so far, and the root is the one row whose parent is empty.",
  section: "d3-hierarchy",
  tags: ["stratify","stratify.id","stratify.parentId","hierarchy","tree"],
  docs: ["repo/docs/d3-hierarchy/stratify.md","repo/docs/d3-hierarchy/hierarchy.md","repo/docs/d3-hierarchy/tree.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
