// crashcat example: Counting Impacts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Counting Impacts",
  summary:
    "onContactAdded estimates each impact's closing speed from the pre-solve velocities; hard hits flash a ring and soft ones are only counted.",
  section: "Listener",
  tags: ["onContactAdded", "motionProperties.linearVelocity"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/docs/listeners.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
