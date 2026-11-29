// mosaic-vgplot example: A client's lifecycle, logged
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A client's lifecycle, logged",
  summary:
    "A MosaicClient subclass that logs every call the coordinator makes: prepare, query with its filter, queryPending, queryResult and update. Brushing the histogram triggers a fresh round.",
  section: "Core: Coordinator & clients",
  tags: ["MosaicClient", "prepare", "query", "queryPending", "queryResult", "update", "filterBy", "coordinator.connect"],
  docs: [
    "repo/docs/core/index.md",
    "repo/docs/api/core/client.md",
    "repo/docs/api/core/coordinator.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
