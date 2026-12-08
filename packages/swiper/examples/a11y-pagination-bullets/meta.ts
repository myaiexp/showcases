// swiper example: Accessibility Pagination Bullets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Accessibility Pagination Bullets",
  summary: "With clickable pagination the A11y module makes each bullet a focusable button with a label from paginationBulletMessage and marks the active one aria-current. Enter or Space on a focused bullet jumps to its slide.",
  section: "Accessibility",
  tags: ["a11y","paginationBulletMessage","pagination","clickable","aria-current"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/a11y/a11y.ts","repo/src/modules/pagination/pagination.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
