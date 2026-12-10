// crashcat example: Overriding Friction per Contact
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Overriding Friction per Contact",
  summary:
    "Three identical lanes on one ramp carry identical boxes; the listener sets combinedFriction to 0, the default or 3 depending on the lane's userData, so the boxes slide, creep or hold.",
  section: "Listener",
  tags: ["settings.combinedFriction", "settings.combinedRestitution"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/src/constraints/contact-constraints.ts", "repo/docs/listeners.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
