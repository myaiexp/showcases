// wavesurfer example: Region Length Limits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Region Length Limits',
  summary:
    'A region that can be stretched only between minLength and maxLength seconds. Sliders change the limits on the live region.',
  section: 'Regions',
  tags: ['minLength', 'maxLength', 'region-update', 'region-updated', 'handle'],
  docs: ['repo/README.md', 'repo/src/plugins/regions.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
