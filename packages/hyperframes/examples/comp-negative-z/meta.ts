// hyperframes example: Negative z-index with isolation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Negative z-index with isolation",
  summary:
    "A backdrop at z-index -1 sits behind the title but above #root's dark background, because the root has isolation: isolate and so makes its own stacking context. In the full view, switch the property off and the backdrop slips behind the root background and disappears.",
  section: "Compositions",
  tags: ["z-index: -1", "isolation: isolate", "stacking context", "negative_z_index"],
  docs: ["repo/docs/concepts/data-attributes.mdx", "repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
