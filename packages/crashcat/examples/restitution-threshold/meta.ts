// crashcat example: Minimum bounce velocity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Minimum bounce velocity",
  summary:
    "Seven balls with restitution 0.9 dropped from 0.4 m to 3.4 m: any impact slower than solver.minVelocityForRestitution lands dead instead of bouncing.",
  section: "Physics World",
  tags: ["worldSettings.solver.minVelocityForRestitution", "restitution"],
  docs: ["repo/src/world-settings.ts", "repo/README.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
