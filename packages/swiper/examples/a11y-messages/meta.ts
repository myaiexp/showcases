// swiper example: Accessibility Messages
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Accessibility Messages",
  summary: "The A11y module labels the arrows and announces moves in a live region. prevSlideMessage, nextSlideMessage, firstSlideMessage and lastSlideMessage set the words. The panel mirrors what a screen reader would hear when you press Enter on an arrow. The slider rebuilds when the language changes.",
  section: "Accessibility",
  tags: ["a11y","prevSlideMessage","nextSlideMessage","firstSlideMessage","lastSlideMessage","notificationClass"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/a11y/a11y.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
