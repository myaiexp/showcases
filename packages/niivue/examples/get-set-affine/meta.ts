// niivue example: Get and Set the Affine
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Get and Set the Affine',
  summary:
    'getVolumeAffine returns a copy of a volume\'s 4x4 affine as nested arrays; edit entries and hand it to setVolumeAffine. The first row\'s translation and x-scale are driven here.',
  section: 'Registration',
  tags: ['getVolumeAffine', 'setVolumeAffine', 'affine'],
  docs: ['repo/packages/docs/docs/registration.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
