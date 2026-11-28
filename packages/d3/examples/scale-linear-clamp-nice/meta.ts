// d3 example: Linear scale: clamp and nice
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Linear scale: clamp and nice",
  summary: "Values that fall outside a scale's domain run past the range unless clamp is on, and nice rounds an untidy domain out to clean ends. Toggle both, or watch a card cycle through the four states.",
  section: "d3-scale",
  tags: ["linear.clamp","linear.nice","scaleLinear","linear.ticks"],
  docs: [
    "repo/docs/d3-scale/linear.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
