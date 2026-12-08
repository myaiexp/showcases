// swiper example: Edge Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Edge Events",
  summary:
    "The ends of the slider light up from its events: reachBeginning and reachEnd as it arrives at either end, fromEdge as it leaves one and toEdge as it arrives, each reading isBeginning and isEnd.",
  section: "Events",
  tags: ["reachBeginning", "reachEnd", "fromEdge", "toEdge", "isBeginning", "isEnd"],
  docs: [
    "repo/src/types/events.ts",
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
