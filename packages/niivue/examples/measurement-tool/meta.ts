// niivue example: Measure a Distance
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Measure a Distance',
  summary:
    'In measurement mode a drag draws a ruler between two points and labels it in millimetres. The measurementCompleted event delivers the result; clearMeasurements removes the lines.',
  section: 'Gestures',
  tags: ['DRAG_MODE.measurement', 'measurementCompleted', 'clearMeasurements', 'showMeasureUnits'],
  docs: [
    'repo/packages/docs/docs/gestures.mdx',
    'repo/packages/docs/docs/events.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/interaction/DragModeManager.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
