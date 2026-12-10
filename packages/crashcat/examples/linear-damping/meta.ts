// crashcat example: Linear Damping
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Linear Damping",
  summary:
    "Four balls leave the same line at the same speed on a slick floor with linearDamping 0, 0.5, 1.5 and 4: higher damping stops them sooner.",
  section: "Rigid Bodies",
  tags: ["linearDamping", "motionProperties.linearDamping"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/body/motion-properties.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
