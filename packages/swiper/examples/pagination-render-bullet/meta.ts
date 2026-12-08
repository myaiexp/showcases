// swiper example: Pagination Custom Bullets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pagination Custom Bullets",
  summary: "renderBullet receives the bullet index and the class name Swiper expects, and returns the HTML for that bullet. Here each bullet is a numbered chip, with bulletClass and bulletActiveClass renamed.",
  section: "Pagination",
  tags: ["pagination","renderBullet","bulletClass","bulletActiveClass","clickable"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/pagination/pagination.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
