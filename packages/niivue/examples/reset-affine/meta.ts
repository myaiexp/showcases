// niivue example: Reset the Affine
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Reset the Affine',
  summary:
    'Every volume remembers the affine it was loaded with. resetVolumeAffine returns it there after any amount of transforming.',
  section: 'Registration',
  tags: ['resetVolumeAffine', 'applyVolumeTransform'],
  docs: ['repo/packages/docs/docs/registration.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
