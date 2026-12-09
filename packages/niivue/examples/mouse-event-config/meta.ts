// niivue example: Custom Mouse Buttons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Mouse Buttons',
  summary:
    'setMouseEventConfig can give the left button a modifier map too: here shift-drag measures and ctrl-drag moves the crosshair, while a plain drag adjusts brightness and contrast with the windowing tool.',
  section: 'Gestures',
  tags: ['setMouseEventConfig', 'withShift', 'withCtrl', 'DRAG_MODE.windowing', 'windowingGainFactor'],
  docs: [
    'repo/packages/docs/docs/gestures.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvdocument.ts',
    'repo/packages/niivue/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
