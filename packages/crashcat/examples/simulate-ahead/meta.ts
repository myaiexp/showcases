// crashcat example: Simulating ten seconds at once
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Simulating ten seconds at once",
  summary:
    "Six hundred updateWorld calls in one loop simulate ten seconds before anything is drawn; every body's path is drawn, then the recording plays back in real time.",
  section: "Quick Start",
  tags: ["updateWorld", "rigidBody.setTransform"],
  docs: ["repo/README.md", "repo/docs/quick-start.ts", "repo/src/update.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
