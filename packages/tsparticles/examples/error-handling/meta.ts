// tsparticles example: Catch a load error
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Catch a load error',
  summary:
    'Engine errors carry stable TSP codes. This example hands load() an invalid HDR peak and prints the message it throws instead of crashing.',
  section: 'Getting Started',
  tags: ['Errors', 'TSP codes', 'hdr.peakNits', 'tsParticles.load'],
  docs: ['repo/markdown/Errors.md', 'repo/markdown/Options/HDR.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
