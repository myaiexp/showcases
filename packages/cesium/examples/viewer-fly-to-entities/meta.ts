// cesium example: Viewer flyTo and zoomTo
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Viewer flyTo and zoomTo",
  summary:
    "Viewer.flyTo frames each entity in turn with a duration and a HeadingPitchRange offset; zoomTo frames them all.",
  section: "Viewer and widgets",
  tags: ["Viewer.flyTo","Viewer.zoomTo","HeadingPitchRange"],
  docs: [
    "repo/packages/widgets/Source/Viewer/Viewer.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
    "repo/packages/core/Source/Color.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
