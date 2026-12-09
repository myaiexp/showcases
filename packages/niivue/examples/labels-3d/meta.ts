// niivue example: Labels in the 3D View
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Labels in the 3D View',
  summary:
    'addLabel pins text to a 3D point, with a leader line, a bullet and a background. Labels belong to the scene document, so they are saved with it; here each hemisphere region gets one.',
  section: 'Documents',
  tags: ['addLabel', 'NVLabel3DStyle', 'LabelAnchorPoint', 'LabelTextAlignment'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvlabel.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
