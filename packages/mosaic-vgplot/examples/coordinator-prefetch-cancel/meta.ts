// mosaic-vgplot example: Prefetch and cancel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Prefetch and cancel",
  summary:
    "A slow exec holds the queue while a query and four prefetches wait behind it; the four prefetches are cancelled before they reach DuckDB. Each request's promise reports whether it resolved or was cancelled.",
  section: "Core: Coordinator & clients",
  tags: ["coordinator.prefetch", "coordinator.cancel", "coordinator.query"],
  docs: [
    "repo/docs/api/core/coordinator.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
