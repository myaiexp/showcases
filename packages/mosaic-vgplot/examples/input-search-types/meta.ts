// mosaic-vgplot example: search types: contains, prefix, suffix, regexp
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "search types: contains, prefix, suffix, regexp",
  summary:
    "The type option decides what the typed text means. Four search boxes write to four Selections, and each filters its own list of athlete names.",
  section: "Inputs",
  tags: ["search", "type", "prefix", "suffix", "regexp", "contains", "Selection.intersect"],
  docs: [
    "repo/docs/api/inputs/search.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
