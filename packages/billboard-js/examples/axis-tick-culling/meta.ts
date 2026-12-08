// billboard-js example: Tick Culling
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tick Culling',
  summary:
    'With 40 categories the labels would collide; tick.culling keeps at most culling.max of them, and a toggle lets you see the difference.',
  section: 'Axis',
  tags: ['axis.x.tick.culling', 'axis.x.tick.culling.max', 'axis.x.tick.culling.lines'],
  docs: [
    'repo/src/config/Options/axis/x.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
