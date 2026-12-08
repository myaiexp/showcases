// pts example: Native Bezier Path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Native Bezier Path',
  summary:
    'Curve.cardinalToBezier converts cardinal anchors into Bezier points, which form.bezier draws as one native path; a pink polyline from Curve.bezier shows the same curve sampled at a chosen number of steps. Handles are drawn too.',
  section: 'Curve',
  tags: ['Curve.cardinalToBezier', 'Curve.bezier', 'CanvasForm.bezier'],
  docs: ['repo/docs.md', 'repo/guide/md/_0400_Op.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
