// g2 example: A continuous legend: ribbon or blocks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A continuous legend: ribbon or blocks',
  summary:
    'Seattle days by high temperature, coloured by the high and sized by rain. The legend shows as a continuous ribbon or as blocks, for colour or for size: the four combinations of type and block.',
  section: 'Chart Component',
  tags: ['legend', 'block', 'type', 'continuous legend', 'quantize'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/component/legend.en.md',
    'repo/site/docs/manual/core/scale/quantize.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
