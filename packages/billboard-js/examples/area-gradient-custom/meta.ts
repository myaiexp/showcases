// billboard-js example: Area: custom linearGradient
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Area: custom linearGradient',
  summary:
    'area.linearGradient also takes the gradient vector and a list of [offset, colour, opacity] stops. A null colour keeps the series colour, a function picks one per series.',
  section: 'Area',
  tags: ['area.linearGradient.x', 'area.linearGradient.y', 'area.linearGradient.stops'],
  docs: [
    'repo/src/config/Options/shape/area.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
