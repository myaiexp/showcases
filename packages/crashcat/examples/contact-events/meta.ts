// crashcat example: Contact Added, Persisted, Removed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Contact Added, Persisted, Removed",
  summary:
    "A ball bounces: it flashes green when onContactAdded fires, yellow while onContactPersisted keeps firing, and red when onContactRemoved reports the contact gone; counters keep the totals.",
  section: "Listener",
  tags: ["onContactAdded", "onContactPersisted", "onContactRemoved"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/docs/listeners.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
