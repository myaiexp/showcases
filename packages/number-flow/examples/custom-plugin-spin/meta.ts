// number-flow example: Custom Plugin: Extra Spin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Plugin: Extra Spin',
  summary:
    'A hand-written Plugin whose getDelta returns the digit change plus whole loops of Digit.length, so every changed digit spins extra times before it settles. A slider sets the number of extra loops.',
  section: 'Plugins',
  tags: ['plugins', 'Plugin', 'getDelta', 'Digit', 'length', 'update'],
  docs: [
    'repo/packages/number-flow/src/plugins/index.ts',
    'repo/packages/number-flow/src/plugins/continuous.ts',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
