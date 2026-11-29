// hyperframes example: Keyframes in one tween
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Keyframes in one tween",
  summary:
    "One gsap.to() with a keyframes array moves a square around a dashed rectangle, turning it a quarter each corner and changing its colour. Each object in the array is a keyframe with its own ease and duration, which is the form the docs' own demo shows.",
  section: "GSAP animation",
  tags: ["keyframes", "gsap.to", "rotation", "backgroundColor", "ease"],
  docs: ["repo/docs/guides/gsap-animation.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
