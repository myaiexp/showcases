// navcat example: Compact heightfield
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Compact heightfield",
  summary:
    "Step 3 of the pipeline. buildCompactHeightfield turns the solid spans into the open space above them, with neighbour links, and createCompactHeightfieldSolidHelper draws its walkable surface.",
  section: 'Generation Pipeline',
  tags: ['buildCompactHeightfield', 'CompactHeightfield', 'createCompactHeightfieldSolidHelper'],
  docs: ['repo/README.md', 'repo/src/generate/compact-heightfield.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
