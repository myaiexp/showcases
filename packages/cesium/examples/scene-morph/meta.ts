// cesium example: Morphing scene modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Morphing scene modes",
  summary:
    "morphTo2D, morphToColumbusView and morphTo3D animate the same scene between its three modes; morphComplete updates the read-out.",
  section: "Scene modes",
  tags: ["Scene.morphTo2D","Scene.morphToColumbusView","Scene.morphTo3D","Scene.morphComplete","SceneMode"],
  docs: [
    "repo/packages/engine/Source/Scene/Scene.js",
    "repo/packages/engine/Source/Scene/SceneMode.js"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
