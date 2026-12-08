// swiper example: Destroy and Rebuild
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Destroy and Rebuild",
  summary:
    "destroy(true, true) detaches every listener and, with cleanStyles, strips the inline sizes and classes Swiper set, so the slides fall back to plain blocks; a new Swiper() on the same element builds it again.",
  section: "Methods & Properties",
  tags: ["destroy", "deleteInstance", "cleanStyles", "destroyed"],
  docs: [
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
