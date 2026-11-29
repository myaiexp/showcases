// charming example: Animating: append and render every frame
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Animating: append and render every frame",
  summary:
    "Charming has no loop of its own: render draws what was appended and forgets it, so an animation appends a whole frame and renders again each tick. The ball is drawn with and without a leading cm.clear; without it every frame lands on the last and the old ones smear. The checkbox (and a timer in cards) flips between them.",
  section: "Flow",
  tags: ["flow.render", "cm.clear", "animating", "stage.loop"],
  docs: ["repo/docs/flow.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
