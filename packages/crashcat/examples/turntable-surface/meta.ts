// crashcat example: Rotating Surface Velocity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Rotating Surface Velocity",
  summary:
    "A static disc is made to behave as a turntable with relativeAngularSurfaceVelocity, sweeping the boxes on it round in circles without ever moving.",
  section: "Listener",
  tags: ["relativeAngularSurfaceVelocity"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/src/constraints/contact-constraints.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
