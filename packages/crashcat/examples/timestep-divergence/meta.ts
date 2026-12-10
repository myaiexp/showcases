// crashcat example: Varying steps diverge
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Varying steps diverge",
  summary:
    "The same world stepped in fixed 1/60 s steps and in two uneven steps per frame of the same total: the outcomes drift metres apart.",
  section: "Determinism",
  tags: ["updateWorld", "deltaTime"],
  docs: ["repo/README.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
