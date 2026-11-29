// hyperframes example: Tracks are not layers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tracks are not layers",
  summary:
    "Two overlapping clips: the one on track 0 is painted in front of the one on track 5 because its CSS z-index is higher. data-track-index is only the lane the browser editor draws; paint order is plain CSS.",
  section: "Compositions",
  tags: ["data-track-index", "z-index", "class=\"clip\""],
  docs: ["repo/docs/concepts/data-attributes.mdx", "repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
