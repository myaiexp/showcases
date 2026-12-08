// quickdraw example: Re-kind a Selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Re-kind a Selection',
  summary:
    'setSelectedGeoKind turns the selected geo shapes into another kind in place and keeps them selected, while selectedGeoKind() reports their shared kind, null when they differ or undefined when none is selected.',
  section: 'Headless & custom UI',
  tags: ['selectedGeoKind', 'setSelectedGeoKind', 'GEO_IDS', 'setSelection'],
  docs: ['repo/packages/core/types/index.d.ts', 'repo/packages/core/src/editor.js', 'repo/apps/docs/content/headless.mdx'],
  provenance: 'pure',
  added: '2026-12-08',
});
