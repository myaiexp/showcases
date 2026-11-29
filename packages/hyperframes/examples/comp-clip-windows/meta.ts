// hyperframes example: Clip windows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Clip windows",
  summary:
    "Three clips with different data-start and data-duration values: the runtime shows each only inside its window, so the yellow, blue and pink blocks overlap in time without a script ever showing or hiding anything. The timeline only animates how each one arrives.",
  section: "Compositions",
  tags: ["class=\"clip\"", "data-start", "data-duration", "data-track-index"],
  docs: ["repo/docs/concepts/data-attributes.mdx", "repo/docs/reference/html-schema.mdx", "repo/docs/concepts/compositions.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
