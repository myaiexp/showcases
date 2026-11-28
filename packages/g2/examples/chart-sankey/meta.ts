// g2 example: Sankey diagram of site traffic
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sankey diagram of site traffic',
  summary:
    'Visitor paths through a website as a sankey mark, fed an object with a links array through data.value; layout.nodeAlign centers the nodes and linkFillOpacity lets crossing flows show through.',
  section: 'Chart Gallery',
  tags: ['sankey', 'data.value.links', 'layout.nodeAlign', 'linkFillOpacity'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/sankey.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
