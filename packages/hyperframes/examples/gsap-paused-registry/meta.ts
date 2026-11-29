// hyperframes example: A paused timeline under the composition id
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A paused timeline under the composition id",
  summary:
    "The minimal GSAP contract, drawn as a film: create the timeline with paused: true, add the tweens, then register it on window.__timelines under the same string as the root's data-composition-id (\"launch\" here). The runtime owns the playhead and seeks that timeline; nothing in the file ever plays it.",
  section: "GSAP animation",
  tags: ["gsap.timeline({ paused: true })", "window.__timelines", "data-composition-id", "fromTo", "stagger"],
  docs: ["repo/docs/guides/gsap-animation.mdx", "repo/docs/reference/html-schema.mdx", "repo/packages/core/docs/core.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
