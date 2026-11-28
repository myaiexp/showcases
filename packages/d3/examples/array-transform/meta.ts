// d3 example: cross, merge, pairs, zip and transpose
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "cross, merge, pairs, zip and transpose",
  summary: "Table-shaped transforms: cross makes every combination of two lists (a grid), merge flattens nested arrays, pairs lists consecutive neighbours, zip and transpose pivot arrays of arrays. Each is shown as a small picture of its input and its result; the select (or the card's timer) picks the one on show.",
  section: "d3-array",
  tags: ["cross","merge","pairs","zip","transpose","filter","map"],
  docs: ["repo/docs/d3-array/transform.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
