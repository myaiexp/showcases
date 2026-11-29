// hyperframes example: Minimal composition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Minimal composition",
  summary:
    "The smallest complete composition: a root with data-composition-id, data-start, data-duration and a size, one class=\"clip\" section with its timing, and a paused gsap.timeline registered on window.__timelines under the same id. The runtime owns the playhead; the player just seeks it.",
  section: "Compositions",
  tags: ["data-composition-id", "data-start", "data-duration", "data-width", "data-track-index", "class=\"clip\"", "window.__timelines"],
  docs: ["repo/docs/reference/html-schema.mdx", "repo/docs/concepts/compositions.mdx", "repo/docs/guides/gsap-animation.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
