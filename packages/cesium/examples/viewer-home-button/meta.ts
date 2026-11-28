// cesium example: Home button and default view
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Home button and default view",
  summary:
    "Camera.DEFAULT_VIEW_RECTANGLE set to northern Europe, so the home button's flight, with an adjustable duration, returns there.",
  section: "Viewer and widgets",
  tags: ["HomeButton","HomeButtonViewModel.duration","Camera.DEFAULT_VIEW_RECTANGLE","Camera.flyHome"],
  docs: [
    "repo/packages/widgets/Source/HomeButton/HomeButton.js",
    "repo/packages/widgets/Source/HomeButton/HomeButtonViewModel.js",
    "repo/packages/engine/Source/Scene/Camera.js",
    "repo/packages/widgets/Source/Viewer/Viewer.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
