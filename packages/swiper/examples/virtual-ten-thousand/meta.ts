// swiper example: Ten Thousand Virtual Slides
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Ten Thousand Virtual Slides",
  summary:
    "The Virtual module keeps only the slides around the active one in the DOM. Ten thousand slides are a plain array; the readout shows how few elements exist at any moment, wherever you jump.",
  section: "Virtual Slides",
  tags: ["virtual", "virtual.slides", "swiper.virtual.from", "swiper.virtual.to", "virtualUpdate", "slideTo"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/virtual/virtual.ts",
    "repo/src/modules/virtual/virtual.css",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
