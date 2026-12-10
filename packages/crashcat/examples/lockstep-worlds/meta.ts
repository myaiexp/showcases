// crashcat example: Two worlds in lockstep
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Two worlds in lockstep",
  summary:
    "Two worlds built by the same calls in the same order and stepped with the same delta stay identical, overlaid solid and wireframe; nudging one body by a micrometre makes them drift apart.",
  section: "Determinism",
  tags: ["createWorld", "updateWorld", "rigidBody.setPosition"],
  docs: ["repo/README.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
