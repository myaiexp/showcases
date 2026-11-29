// charming example: Noise against random
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Noise against random",
  summary:
    "Nearby inputs give nearby noise values, which is why noise looks like natural motion where Math.random looks like static. Two scrolling traces draw 150 recent samples each, one from Math.random and one from cm.noise(0, 1) along one coordinate, and a dot rides the newest sample of each.",
  section: "Noise",
  tags: ["cm.noise", "Math.random", "1D noise", "cm.line"],
  docs: ["repo/docs/noise.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
