// wavesurfer example: Editable Region Labels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Editable Region Labels',
  summary:
    'Regions with contentEditable labels: click the text and rename the region. region-content-changed reports the new text.',
  section: 'Regions',
  tags: ['contentEditable', 'region-content-changed', 'getContent', 'setContent'],
  docs: ['repo/README.md', 'repo/src/plugins/regions.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
