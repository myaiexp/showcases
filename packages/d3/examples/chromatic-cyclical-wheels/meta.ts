// d3 example: Cyclical colour: rainbow and sinebow
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cyclical colour: rainbow and sinebow",
  summary: "interpolateRainbow and interpolateSinebow are periodic, so they close into a wheel. Each ring is drawn with arc, and the pair of them rotate in opposite directions, which shows where Rainbow dips in lightness and Sinebow does not.",
  section: "d3-scale-chromatic",
  tags: ["interpolateRainbow","interpolateSinebow","arc","timer"],
  docs: [
    "repo/docs/d3-scale-chromatic/cyclical.md",
    "repo/docs/d3-shape/arc.md",
    "repo/docs/d3-timer.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
