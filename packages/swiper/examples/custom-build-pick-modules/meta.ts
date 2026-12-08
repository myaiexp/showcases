// swiper example: Pick Your Modules
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pick Your Modules",
  summary:
    "Import only the modules you use from 'swiper/modules' and list them in the modules array. Tick modules to install them on a plain slider; options for modules that are not listed are ignored.",
  section: "Custom Build",
  tags: ["modules", "swiper/modules", "Navigation", "Pagination", "Scrollbar", "Autoplay"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/pages/get-started.mdx",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
