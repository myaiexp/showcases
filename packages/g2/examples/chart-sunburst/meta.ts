// g2 example: Sunburst chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sunburst chart',
  summary:
    'The flare hierarchy as concentric rings: the sunburst mark comes from the extension-plot library, registered with extend(Runtime, {...corelib(), ...plotlib()}), and sizes each arc by summed leaf value.',
  section: 'Chart Gallery',
  tags: ['sunburst', 'extend', 'plotlib', 'waveIn', 'encode.value'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/sunburst.en.md',
    'repo/site/docs/manual/core/mark/sunburst.en.md',
    'repo/site/docs/manual/extra-topics/bundle.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
