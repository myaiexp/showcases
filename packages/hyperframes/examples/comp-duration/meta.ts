// hyperframes example: Explicit or inferred duration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Explicit or inferred duration",
  summary:
    "A 2 s animation with a clip that holds until 5 s. With the root's data-duration=\"5\" the film is 5 s long. In the full view, drop the attribute and the length follows the timeline (2 s) and cuts the outro; or keep it dropped and extend the timeline with tl.set({}, {}, 5), the common-mistakes recipe.",
  section: "Compositions",
  tags: ["data-duration", "inferred duration", "tl.set({}, {}, 5)", "window.__timelines"],
  docs: ["repo/docs/guides/gsap-animation.mdx", "repo/docs/reference/html-schema.mdx", "repo/packages/core/docs/common-mistakes.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
