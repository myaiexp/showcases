// billboard-js example: Tick Text Position
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tick Text Position',
  summary:
    'tick.text.inner pulls the first and last x labels inside the plot, and tick.text.position nudges every label by a pixel offset.',
  section: 'Axis',
  tags: ['axis.x.tick.text.inner', 'axis.x.tick.text.position', 'axis.y.tick.text.position'],
  docs: [
    'repo/src/config/Options/axis/x.ts',
    'repo/src/config/Options/axis/y.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
