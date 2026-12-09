// niivue example: Drag Modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Drag Modes',
  summary:
    'A mouse drag can do different jobs. setMouseEventConfig maps each button to a DRAG_MODE: crosshair, contrast, windowing, pan, slicer3D, measurement, angle or roiSelection. Choose the left button\'s job here.',
  section: 'Gestures',
  tags: ['setMouseEventConfig', 'DRAG_MODE', 'MouseEventConfig', 'dragModePrimary'],
  docs: [
    'repo/packages/docs/docs/gestures.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvdocument.ts',
    'repo/packages/niivue/src/niivue/interaction/DragModeManager.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
