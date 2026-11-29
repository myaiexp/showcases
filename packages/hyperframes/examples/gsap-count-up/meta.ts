// hyperframes example: Counting numbers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Counting numbers",
  summary:
    "Three stat tiles count up from zero: the tween animates a plain object and onUpdate writes the rounded, formatted value into the text. Using fromTo on the object means a rewind or a jump to any frame resets the counter, so the numbers are right when scrubbed.",
  section: "GSAP animation",
  tags: ["onUpdate", "fromTo", "number counter", "ease", "stagger"],
  docs: ["repo/docs/guides/gsap-animation.mdx", "repo/docs/guides/motion-graphics.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
