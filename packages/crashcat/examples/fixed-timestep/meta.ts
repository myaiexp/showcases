// crashcat example: Fixed time step with interpolation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Fixed time step with interpolation",
  summary:
    "The README's accumulator loop steps two identical worlds at a fixed, low rate; the right one is drawn interpolated between its last two steps by alpha and moves smoothly.",
  section: "Physics World",
  tags: ["updateWorld", "accumulator", "alpha"],
  docs: ["repo/README.md", "repo/docs/stepping.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
