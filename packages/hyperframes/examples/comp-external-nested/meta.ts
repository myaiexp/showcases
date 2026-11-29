// hyperframes example: Nested composition from a file
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Nested composition from a file",
  summary:
    "The lower third is its own file, compositions/lower-third.html, with its markup in a template. The parent places a 1100 × 260 host with data-composition-src, data-start 1 and data-duration 3.5; the runtime mounts the file, runs its script and seeks its timeline from the parent playhead.",
  section: "Compositions",
  tags: ["data-composition-src", "<template>", "data-start", "data-duration", "nested composition", "window.__timelines"],
  docs: ["repo/docs/concepts/compositions.mdx", "repo/docs/reference/html-schema.mdx", "repo/docs/guides/gsap-animation.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
