// hyperframes example: Starting inside a child
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Starting inside a child",
  summary:
    "One 4 s ticker.html, two hosts, both 2 s long and both starting at 0. The right host adds data-playback-start=\"2\", so it shows the child from its second second: the left counter runs 0 to 50, the right one 50 to 100.",
  section: "Compositions",
  tags: ["data-playback-start", "data-composition-src", "data-duration", "nested composition"],
  docs: ["repo/docs/concepts/compositions.mdx", "repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
