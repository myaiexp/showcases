// pts example: Cutouts With Minus
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cutouts With Minus',
  summary:
    'Path.minusFront subtracts moving shapes from a plate, leaving holes; switch to Path.minusBack to keep only the part of the frontmost shape, the pointer\'s square, that lies outside all the others.',
  section: 'Path',
  tags: ['Path.minusFront', 'Path.minusBack', 'CanvasForm.compound', 'Polygon.rectangle'],
  docs: ['repo/docs.md', 'repo/src/_path.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
