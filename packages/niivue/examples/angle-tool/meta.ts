// niivue example: Measure an Angle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Measure an Angle',
  summary:
    'Angle mode takes two drags: the first line, then the second line from a shared end point. The angle between them is printed on the image and delivered by angleCompleted.',
  section: 'Gestures',
  tags: ['DRAG_MODE.angle', 'angleCompleted', 'clearAngles', 'clearAllMeasurements'],
  docs: [
    'repo/packages/docs/docs/gestures.mdx',
    'repo/packages/docs/docs/events.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/interaction/DragModeManager.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
