// mosaic-vgplot example: Disabling a client
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Disabling a client",
  summary:
    "A disabled client stops answering selection changes, and a disconnected one is forgotten. The count below follows the brush while enabled, freezes while disabled, and catches up when re-enabled.",
  section: "Core: Coordinator & clients",
  tags: ["MosaicClient", "enabled", "coordinator.disconnect", "filterBy", "count"],
  docs: [
    "repo/docs/api/core/client.md",
    "repo/docs/api/core/coordinator.md",
    "repo/docs/core/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
