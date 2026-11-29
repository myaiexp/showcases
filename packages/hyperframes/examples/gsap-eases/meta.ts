// hyperframes example: Six eases, one distance
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Six eases, one distance",
  summary:
    "Six dots cover the same distance in the same 2.4 s and differ only in ease: none, power3.inOut, back.out(2), elastic.out(1, 0.4), bounce.out and expo.out. The lanes are built by a loop in the composition's script from a list of ease names.",
  section: "GSAP animation",
  tags: ["ease", "power3.inOut", "back.out", "elastic.out", "bounce.out", "expo.out", "fromTo"],
  docs: ["repo/docs/guides/gsap-animation.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
