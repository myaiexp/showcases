// hyperframes example: Timelines inside a timeline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Timelines inside a timeline",
  summary:
    "Three cards each get their own entrance timeline from one enter() function, and tl.add(child, position) places them 0.5 s apart on the composition's single timeline; leave() timelines remove them. This is GSAP nesting inside one composition, not nested compositions, which the docs say never to add to the parent.",
  section: "GSAP animation",
  tags: ["gsap.timeline()", "tl.add(child, position)", "stagger", "fromTo", "window.__timelines"],
  docs: ["repo/docs/guides/gsap-animation.mdx", "repo/docs/concepts/compositions.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
