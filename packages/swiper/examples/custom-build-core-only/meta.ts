// swiper example: Core Only Swiper
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Core Only Swiper",
  summary:
    "The smallest install: import Swiper from 'swiper' and the core CSS, no modules. Layout, touch and the API work; pagination and navigation options are accepted but do nothing, which the readout proves.",
  section: "Custom Build",
  tags: ["modules", "import Swiper from 'swiper'", "swiper/css", "pagination", "navigation"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/pages/get-started.mdx",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
