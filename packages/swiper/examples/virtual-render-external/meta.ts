// swiper example: Virtual renderExternal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Virtual renderExternal",
  summary:
    "With renderExternal Swiper only works out which slides are needed (from, to, offset) and hands them to your own function, which draws them however it likes. Here the function builds the slide elements itself.",
  section: "Virtual Slides",
  tags: ["virtual.renderExternal", "virtual.renderExternalUpdate", "VirtualData"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/virtual/virtual.ts",
    "repo/src/modules/virtual/virtual.css",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
