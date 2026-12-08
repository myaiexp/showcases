// swiper example: Flip Limit Rotation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Flip Limit Rotation",
  summary:
    "With limitRotation on (the default) a slide never rotates past 180 degrees as you drag, so pulling the first slide backwards only stretches it. Off, the drag keeps turning the card.",
  section: "Flip Effect",
  tags: ["flipEffect", "effect", "flipEffect.limitRotation", "rewind"],
  docs: [
    "repo/src/modules/effect-flip/effect-flip.ts",
    "repo/src/modules/effect-flip/effect-flip.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
