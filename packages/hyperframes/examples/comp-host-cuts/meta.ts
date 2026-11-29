// hyperframes example: Host shorter or longer than the child
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Host shorter or longer than the child",
  summary:
    "The same meter.html (a 2 s timeline) sits in two hosts. The 1.2 s host cuts the ring off at about 60 percent; the 4.7 s host lets the timeline finish and then holds its last frame. The host data-duration is the visible window, not the child's length.",
  section: "Compositions",
  tags: ["data-composition-src", "data-duration", "nested composition", "host window"],
  docs: ["repo/docs/reference/html-schema.mdx", "repo/docs/concepts/compositions.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
