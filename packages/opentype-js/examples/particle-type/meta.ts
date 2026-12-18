// opentype-js example: Particle type
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particle type',
  summary:
    'A swarm of particles settles on the outline of a word in Abril Fatface, then bursts and regroups as the next word: Font.getPath gives the outline, its commands give every particle a home.',
  section: 'Highlights',
  tags: ['Font.getPath', 'Font.getAdvanceWidth', 'Path.commands'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/path.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
