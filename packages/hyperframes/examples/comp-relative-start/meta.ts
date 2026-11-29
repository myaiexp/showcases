// hyperframes example: Relative start times
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Relative start times",
  summary:
    "Four bars drawn by four clips: intro starts at 0, next starts when intro ends (data-start=\"intro\"), gap at \"next + 0.5\" and overlap at \"gap - 0.5\". A moving playhead shows each clip appearing exactly where the expression says, with no seconds typed for the last three.",
  section: "Compositions",
  tags: ["data-start=\"clip-id\"", "data-start=\"id + 0.5\"", "data-start=\"id - 0.5\"", "data-duration"],
  docs: ["repo/docs/concepts/data-attributes.mdx", "repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
