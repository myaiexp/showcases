// d3 example: Tweens: attrTween, styleTween and textTween
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tweens: attrTween, styleTween and textTween",
  summary: "Three custom interpolations in one scene. attrTween draws a growing arc by interpolating its angle, styleTween blends a colour through the Lab space, and textTween counts a number up with a thousands separator.",
  section: "d3-transition",
  tags: ["transition.attrTween","transition.styleTween","transition.textTween","transition.tween","d3.interpolate","d3.interpolateLab","arc"],
  docs: [
    "repo/docs/d3-transition/modifying.md",
    "repo/docs/d3-interpolate/color.md",
    "repo/docs/d3-interpolate/value.md",
    "repo/docs/d3-shape/arc.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
