// pts example: Cardinal Tension
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cardinal Tension',
  summary:
    'Curve.cardinal with its tension sweeping from 0 to 1 is drawn over the Catmull-Rom curve (tension 0.5). The pointer is one of the anchors, so you can pull the curve around.',
  section: 'Curve',
  tags: ['Curve.cardinal', 'Curve.catmullRom', 'Num.cycle'],
  docs: ['repo/docs.md', 'repo/guide/md/_0400_Op.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
