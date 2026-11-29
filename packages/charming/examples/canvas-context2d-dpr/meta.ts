// charming example: context2d and the device pixel ratio
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'context2d and the device pixel ratio',
  summary:
    'cm.context2d sizes the canvas backing store to width x dpr by height x dpr, keeps the CSS size at width x height, and scales the context so you draw in CSS pixels. The same drawing is made at dpr 1, 2 and 4 and magnified with nearest-neighbour scaling, so the extra pixels behind each CSS pixel show.',
  section: 'Canvas',
  tags: ['cm.context2d', 'dpr', 'width', 'height', 'backing store'],
  docs: ['repo/docs/canvas.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
