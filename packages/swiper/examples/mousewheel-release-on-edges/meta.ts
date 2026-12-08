// swiper example: Mousewheel Release on Edges
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mousewheel Release on Edges",
  summary: "By default the slider swallows the wheel even when it cannot move further. With releaseOnEdges true, at the first or last slide the event is left alone so the page scrolls on. The badge shows who took each wheel event.",
  section: "Mousewheel Control",
  tags: ["mousewheel","releaseOnEdges"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/mousewheel/mousewheel.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
