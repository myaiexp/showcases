// hyperframes example: A seeded confetti burst
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A seeded confetti burst",
  summary:
    "A confetti burst of 70 pieces whose angles, sizes, hues and delays all come from a small mulberry32 generator seeded with SEED. Every loop, scrub and render draws the same burst; Math.random would draw a new one each time and break the determinism the docs require. Pick another seed in the full view for another, equally repeatable, burst.",
  section: "GSAP animation",
  tags: ["seeded random", "mulberry32", "Math.random", "determinism", "fromTo"],
  docs: ["repo/docs/concepts/determinism.mdx", "repo/docs/guides/gsap-animation.mdx", "repo/docs/help.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
