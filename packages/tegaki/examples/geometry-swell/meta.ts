// tegaki example: Geometry Hook: Swell
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Geometry Hook: Swell",
  summary:
    "A geometry hook returns a new path for each stroke, once per layout. This swell plugin, written from the docs, uses path.map to make every stroke fat in the middle and thin at both ends; a slider sets how deep the swell goes.",
  section: "Writing plugins",
  tags: ["geometry","StrokePath.map","TegakiPlugin"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
