// crashcat example: Solver iterations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Solver iterations",
  summary:
    "Three towers of fourteen boxes with the solver's velocity and position iterations set by sliders: fewer iterations step faster and the towers sway or fall.",
  section: "Optimization",
  tags: ["worldSettings.solver.velocityIterations", "worldSettings.solver.positionIterations"],
  docs: ["repo/README.md", "repo/src/world-settings.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
