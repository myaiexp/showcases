// party-js example: emitFrom disk and rect
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'emitFrom disk and rect',
  summary:
    'Three streams spawn dots from an emitFrom() disk, a rectangle and a rectangle of height 0 (a line). The dots stay where they spawn to show the area.',
  section: 'Samplers and randomness',
  tags: ['emitFrom', 'DiskEmissionShape', 'RectEmissionShape', 'schedule.rate'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/emitter/shape.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
