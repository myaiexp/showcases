// tsparticles example: A different out mode on each edge
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A different out mode on each edge',
  summary:
    'Left and right wrap round while the top and bottom bounce. Set only the sides that differ and let default cover the others.',
  section: 'Movement',
  tags: ['outModes.left', 'outModes.right', 'outModes.default'],
  docs: ['repo/markdown/Options/Particles/OutModes.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
