// crashcat example: Deferred Body Removal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Deferred Body Removal",
  summary:
    "Balls roll into a lava pit; the listener only records which bodies touched it, and they are removed after updateWorld returns.",
  section: "Listener",
  tags: ["onContactAdded", "rigidBody.remove", "userData"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/docs/listeners.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
