// swiper example: Creative Shadow Per Progress
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Creative Shadow Per Progress",
  summary:
    "With shadow on for prev and next, every side slide is darkened the same by default. shadowPerProgress splits the shadow across limitProgress, so slides further out get darker.",
  section: "Creative Effect",
  tags: ["creativeEffect", "effect", "creativeEffect.shadowPerProgress", "creativeEffect.shadow", "limitProgress"],
  docs: [
    "repo/src/modules/effect-creative/effect-creative.ts",
    "repo/src/modules/effect-creative/effect-creative.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
