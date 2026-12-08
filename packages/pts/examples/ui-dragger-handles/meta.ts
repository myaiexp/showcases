// pts example: UIDragger Handles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'UIDragger Handles',
  summary:
    'Four UIDragger circles are the control points of a Bezier curve. The scripted pointer drags them one after another; onDrag moves each handle using the offset state so the grab point stays under the pointer.',
  section: 'UI',
  tags: ['UIDragger', 'UIDragger.onDrag', 'UIDragger.onDrop', 'UI.state', 'Curve.bezier', 'Circle.fromCenter'],
  docs: ['repo/docs.md', 'repo/src/UI.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
