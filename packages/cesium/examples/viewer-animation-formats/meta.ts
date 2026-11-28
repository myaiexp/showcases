// cesium example: Animation dial formatters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Animation dial formatters",
  summary:
    "The animation widget's dateFormatter and timeFormatter replaced with day-of-year text, plus custom shuttle ring ticks and snapToTicks.",
  section: "Viewer and widgets",
  tags: ["AnimationViewModel.dateFormatter","AnimationViewModel.timeFormatter","setShuttleRingTicks","snapToTicks"],
  docs: [
    "repo/packages/widgets/Source/Animation/AnimationViewModel.js",
    "repo/packages/widgets/Source/Animation/Animation.js",
    "repo/packages/widgets/Source/Viewer/Viewer.js"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
