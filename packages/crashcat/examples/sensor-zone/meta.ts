// crashcat example: Sensors
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sensors",
  summary:
    "A sensor box is a trigger zone: balls fall through it without being touched and it lights up while any of them is inside.",
  section: "Rigid Bodies",
  tags: ["sensor", "onContactAdded", "onContactRemoved"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/docs/listeners.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
