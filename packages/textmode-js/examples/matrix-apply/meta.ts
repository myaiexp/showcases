// textmode-js example: Matrices
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matrices',
  summary:
    'applyMatrix() applies a hand-built 4x4 matrix (a rotation, a 1.5 scale and a translation) to the left block, while on the right resetMatrix() discards a translate, rotate and scale already applied. A slider sets the angle; shear matrices are rejected.',
  section: 'Transforms',
  tags: ['applyMatrix', 'resetMatrix', 'translate', 'rotateZ', 'scale'],
  docs: ['repo/docs/transforms.md', 'repo/api/textmode.js/classes/Textmodifier/methods/applyMatrix.md', 'repo/api/textmode.js/classes/Textmodifier/methods/resetMatrix.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
