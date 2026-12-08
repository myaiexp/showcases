// swiper example: Right to Left
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Right to Left",
  summary:
    "A dir=\"rtl\" attribute on the container mirrors the slider for right-to-left languages: the first slide starts on the right and next moves left. changeLanguageDirection() switches it at runtime.",
  section: "Parameters",
  tags: ["rtl", "dir", "changeLanguageDirection", "rtlTranslate"],
  docs: [
    "repo/src/core/core.ts",
    "repo/src/pages/swiper-api.mdx",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
