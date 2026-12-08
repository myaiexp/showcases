// swiper example: Initial Slide
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Initial Slide",
  summary:
    "initialSlide opens the slider on any index with no transition. With runCallbacksOnInit (the default) the start-up slideChange events fire during init, which the readout lists.",
  section: "Parameters",
  tags: ["initialSlide", "runCallbacksOnInit", "init", "slideChange"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
