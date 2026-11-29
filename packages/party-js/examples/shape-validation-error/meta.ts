// party-js example: Shape validation errors
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shape validation errors',
  summary:
    'Pick a shape and the effect is created inside a try block. A polygon with 2 sides, a negative corner radius or an innerRadius of 0 throws a PartyJSError that the example catches and shows.',
  section: 'Shapes',
  tags: ['PartyJSError', 'PolygonShape', 'SquareShape', 'StarShape'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/src/shapes/validate.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
