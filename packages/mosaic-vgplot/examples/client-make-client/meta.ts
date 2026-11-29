// mosaic-vgplot example: makeClient with a slider filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "makeClient with a slider filter",
  summary:
    "makeClient builds a client from a few callbacks. This one counts penguins per species with a query that takes the selection's filter, and draws the counts as an SVG bar chart.",
  section: "Core: Coordinator & clients",
  tags: ["makeClient", "query", "queryResult", "selection", "slider", "filterBy"],
  docs: [
    "repo/docs/api/core/client.md",
    "repo/docs/api/core/coordinator.md",
    "repo/docs/api/inputs/slider.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
