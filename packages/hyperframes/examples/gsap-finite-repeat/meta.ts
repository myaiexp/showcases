// hyperframes example: Finite repeats
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Finite repeats",
  summary:
    "A pendulum swings six times (repeat: 5, yoyo: true) and a gear turns twelve (repeat: 11): every loop is counted, so the timeline has a real end that matches the root's data-duration of 6 s. The docs forbid infinite repeats because a composition must have a known length to seek and render.",
  section: "GSAP animation",
  tags: ["repeat", "yoyo", "data-duration", "repeat: -1", "fromTo", "ease"],
  docs: ["repo/docs/guides/gsap-animation.mdx", "repo/docs/concepts/determinism.mdx", "repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
