// swiper example: Event Log
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Event Log",
  summary:
    "A live log of the slide-change and transition events in the order Swiper fires them, attached both through the on parameter and through swiper.on(); a drag that snaps back fires slideResetTransitionStart instead.",
  section: "Events",
  tags: ["on", "slideChange", "activeIndexChange", "slideChangeTransitionStart", "slideChangeTransitionEnd", "transitionStart", "transitionEnd", "slideResetTransitionStart"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
