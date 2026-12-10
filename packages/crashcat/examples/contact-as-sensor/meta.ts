// crashcat example: Contact as Sensor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Contact as Sensor",
  summary:
    "Green balls pass through a gate while red ones bounce off it, because the listener sets settings.isSensor on the contacts of green balls only.",
  section: "Listener",
  tags: ["settings.isSensor"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/src/constraints/contact-constraints.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
