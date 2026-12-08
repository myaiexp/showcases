// pts example: Crop With A Mask
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Crop With A Mask',
  summary:
    'Several crossing bars lie under a circle mask on the pointer. Path.crop keeps their faces inside the last shape, the mask, and discards the mask itself.',
  section: 'Path',
  tags: ['Path.crop', 'Polygon.rectangle', 'Polygon.fromCenter', 'CanvasForm.compound'],
  docs: ['repo/docs.md', 'repo/src/_path.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
