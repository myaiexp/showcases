// hyperframes example: Stagger from the centre and the edges
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stagger from the centre and the edges",
  summary:
    "A 9 × 5 grid of tiles animated by one tween each wave. stagger: { grid: [5, 9], amount: 1, from: \"center\" } ripples the grid outward; the second wave uses from: \"edges\" and the third returns through the centre. The tiles are created by the composition's script before the timeline is built.",
  section: "GSAP animation",
  tags: ["stagger", "grid", "from: \"center\"", "from: \"edges\"", "amount", "fromTo"],
  docs: ["repo/docs/guides/gsap-animation.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
