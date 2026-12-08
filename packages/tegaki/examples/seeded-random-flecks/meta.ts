// tegaki example: seededRandom: Flecks That Hold Still
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "seededRandom: Flecks That Hold Still",
  summary:
    "seededRandom(seed, key) returns a generator that gives the same numbers for the same seed and key. An overlay scatters flecks around each stroke from it, so they hold still from frame to frame, and a readout proves the same call twice returns the same sequence while another seed does not.",
  section: "Helpers",
  tags: ["seededRandom","random(key)","seed"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
