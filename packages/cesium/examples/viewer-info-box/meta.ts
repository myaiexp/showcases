// cesium example: Info box descriptions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Info box descriptions",
  summary:
    "An entity's HTML description appears in the info box when it is selected; code selects each city in turn through selectedEntity.",
  section: "Viewer and widgets",
  tags: ["Viewer.selectedEntity","Entity.description","InfoBox"],
  docs: [
    "repo/packages/widgets/Source/Viewer/Viewer.js",
    "repo/packages/widgets/Source/InfoBox/InfoBox.js",
    "repo/packages/engine/Source/DataSources/Entity.js"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
