// niivue example: Translate an Overlay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Translate an Overlay',
  summary:
    'applyVolumeTransform moves, rotates or scales a loaded volume by editing its affine. Here the activation overlay is translated against the brain with three sliders; resetVolumeAffine first keeps each move absolute.',
  section: 'Registration',
  tags: ['applyVolumeTransform', 'resetVolumeAffine', 'AffineTransform', 'translation'],
  docs: ['repo/packages/docs/docs/registration.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
