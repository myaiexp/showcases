// a5 example: London at Resolutions 0, 1 and 5
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "London at Resolutions 0, 1 and 5",
  summary:
    "The docs' London walk-through: the origin at resolution 0, quintant 5 \u00d7 origin + k at 1, the curve value at 5, and the tag, with a slider for any resolution.",
  section: "Technical Details",
  tags: ["lonLatToCell", "getResolution"],
  docs: ["repo/docs/technical/index-encoding.md", "repo/docs/technical/bit-tags.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
