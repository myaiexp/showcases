// mosaic-vgplot example: Handling queryError
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Handling queryError",
  summary:
    "A client's queryError method receives a failed query's error. This client asks for a column that does not exist, shows DuckDB's message instead of crashing, then recovers with a good query.",
  section: "Core: Coordinator & clients",
  tags: ["MosaicClient", "queryError", "requestQuery", "queryResult"],
  docs: [
    "repo/docs/api/core/client.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
