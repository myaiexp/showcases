// mosaic-vgplot example: Query cache hits and misses
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Query cache hits and misses",
  summary:
    "The coordinator caches query results. Timing the same aggregate shows a cold run, a cached repeat, and a repeat with cache: false that goes back to DuckDB.",
  section: "Core: Coordinator & clients",
  tags: ["coordinator.query", "cache", "coordinator.clear", "performance"],
  docs: [
    "repo/docs/api/core/coordinator.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
