// number-flow example: Custom Plugin: onUpdate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Plugin: onUpdate',
  summary:
    'A Plugin whose onUpdate(data, prev, flow) receives the keyed parts of the new and the previous value. The scene lists every part key (integer:0, group:0, fraction:1 ...) and marks the ones that are new.',
  section: 'Plugins',
  tags: ['plugins', 'Plugin', 'onUpdate', 'Data', 'formatToData', 'currency'],
  docs: [
    'repo/packages/number-flow/src/plugins/index.ts',
    'repo/packages/number-flow/src/formatter.ts',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
