// swiper example: Photo Viewer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Photo Viewer",
  summary:
    "A gallery with a filmstrip: a free-mode thumbnail slider is passed to the main slider's thumbs option, so clicking a thumbnail or swiping the picture keeps both in step.",
  section: "Highlights",
  tags: ["thumbs", "thumbs.swiper", "autoScrollOffset", "slideThumbActiveClass", "freeMode", "watchSlidesProgress", "navigation"],
  docs: [
    "repo/src/modules/thumbs/thumbs.ts",
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/free-mode/free-mode.ts",
    "repo/src/modules/navigation/navigation.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
