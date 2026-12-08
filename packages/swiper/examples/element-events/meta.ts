// swiper example: Swiper Element Events And Prefix
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Swiper Element Events And Prefix",
  summary:
    "Every Swiper event is dispatched as a DOM event on the element, lowercased and prefixed with \"swiper\"; the arguments arrive in event.detail. The events-prefix attribute renames them all.",
  section: "Swiper Element",
  tags: ["swiperslidechange", "event.detail", "events-prefix", "eventsPrefix", "addEventListener"],
  docs: [
    "repo/src/pages/element.mdx",
    "repo/src/swiper-element.ts",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
