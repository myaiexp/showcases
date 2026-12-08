// swiper example: Virtual Append Prepend Remove
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Virtual Append Prepend Remove",
  summary:
    "The Virtual module has its own manipulation methods: swiper.virtual.appendSlide, prependSlide and removeSlide change the slides array and re-render the window. Add and remove slides and watch the active slide hold its place.",
  section: "Virtual Slides",
  tags: ["virtual.appendSlide", "virtual.prependSlide", "virtual.removeSlide", "virtual.slides"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/virtual/virtual.ts",
    "repo/src/modules/virtual/virtual.css",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
