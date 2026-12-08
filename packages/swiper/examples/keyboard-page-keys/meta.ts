// swiper example: Keyboard Page Keys and Speed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Keyboard Page Keys and Speed",
  summary: "In a vertical slider the up and down arrows move the slides, and with pageUpDown on, PageUp and PageDown do too. speed sets the transition time (in ms) of keyboard moves only. Cards do not listen to keys.",
  section: "Keyboard Control",
  tags: ["keyboard","pageUpDown","speed","direction","keyPress"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/keyboard/keyboard.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
