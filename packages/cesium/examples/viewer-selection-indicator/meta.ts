// cesium example: Selection indicator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Selection indicator",
  summary:
    "With the info box off, the selection indicator's bracket still follows a moving selected entity across the globe.",
  section: "Viewer and widgets",
  tags: ["Viewer.selectionIndicator","Viewer.selectedEntity","SelectionIndicator"],
  docs: [
    "repo/packages/widgets/Source/Viewer/Viewer.js",
    "repo/packages/widgets/Source/SelectionIndicator/SelectionIndicator.js",
    "repo/packages/engine/Source/DataSources/SampledPositionProperty.js",
    "repo/packages/core/Source/ClockRange.js",
    "repo/packages/core/Source/Color.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
