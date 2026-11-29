// mosaic-vgplot example: Param value drives a mark
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Param value drives a mark",
  summary:
    "Param.value(3) is a reactive variable. A slider writes it, the dots' r channel reads it, and the plot redraws on every update without re-querying the database.",
  section: "Core: Params",
  tags: ["Param.value", "param.value", "slider", "dot"],
  docs: [
    "repo/docs/core/index.md",
    "repo/docs/api/core/param.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
