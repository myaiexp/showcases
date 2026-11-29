// hyperframes example: Chained countdown
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Chained countdown",
  summary:
    "A 3, 2, 1, GO countdown made of four clips that each name the one before as data-start. Change one duration and everything after it moves; there is not a single absolute time after the first clip.",
  section: "Compositions",
  tags: ["data-start=\"clip-id\"", "data-duration", "class=\"clip\""],
  docs: ["repo/docs/concepts/data-attributes.mdx", "repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
