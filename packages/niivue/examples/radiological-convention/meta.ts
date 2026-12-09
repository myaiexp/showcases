// niivue example: Radiological Convention
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Radiological Convention',
  summary:
    'setRadiologicalConvention(true) mirrors the slices so the patient\'s left appears on the right of the screen, the way radiologists read scans.',
  section: 'Layouts',
  tags: ['setRadiologicalConvention', 'getRadiologicalConvention'],
  docs: ['repo/packages/docs/docs/layouts.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
