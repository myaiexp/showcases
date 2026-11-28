// d3 example: easeBack overshoot, easeElastic amplitude and period
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "easeBack overshoot, easeElastic amplitude and period",
  summary: "Two easings that leave the range on purpose. easeBack pulls back (or overshoots) by a set distance, and easeElastic rings around the target with a chosen amplitude and period. Both settings reshape the curve live.",
  section: "d3-ease",
  tags: ["easeBack","easeBackOut","easeBackInOut","back.overshoot","easeElastic","easeElasticOut","elastic.amplitude","elastic.period"],
  docs: [
    "repo/docs/d3-ease.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
