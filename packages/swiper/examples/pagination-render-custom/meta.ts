// swiper example: Pagination Custom Type
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pagination Custom Type",
  summary: "type 'custom' leaves the rendering entirely to renderCustom, which gets the Swiper, the current number and the total. Here it prints a sentence and a row of squares, updated on every slide change.",
  section: "Pagination",
  tags: ["pagination","type","renderCustom"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/pagination/pagination.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
