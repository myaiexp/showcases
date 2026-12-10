// crashcat example: Conveyor Belt
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Conveyor Belt",
  summary:
    "A static slab acts as a conveyor: the listener sets relativeLinearSurfaceVelocity on its contacts and the boxes riding it are carried along and dropped off the end.",
  section: "Listener",
  tags: ["relativeLinearSurfaceVelocity"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/src/constraints/contact-constraints.ts", "repo/docs/listeners.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
