// mosaic-vgplot example: Reading clauses and predicates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Reading clauses and predicates",
  summary:
    "A live readout of a selection's clauses, active value, valueFor(source) and the SQL predicate it resolves to, updated as you brush.",
  section: "Core: Selections",
  tags: ["selection.clauses", "selection.value", "selection.valueFor", "selection.predicate", "selection.active"],
  docs: [
    "repo/docs/api/core/selection.md",
    "repo/docs/api/vgplot/interactors.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
