// mosaic-vgplot example: requestUpdate on a Param change
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "requestUpdate on a Param change",
  summary:
    "A client whose query reads a Param asks the coordinator for a throttled update whenever the Param changes. The slider sets how many of the heaviest penguins to list.",
  section: "Core: Coordinator & clients",
  tags: ["MosaicClient", "requestUpdate", "Param.value", "limit", "orderby"],
  docs: [
    "repo/docs/api/core/client.md",
    "repo/docs/api/core/param.md",
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
