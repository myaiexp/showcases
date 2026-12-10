// navcat example: Simplified contours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Simplified contours',
  summary:
    'Step 5 of the pipeline. buildContours straightens each region\'s outline to within maxSimplificationError voxels and splits long edges; createSimplifiedContoursHelper draws them as the slider and ContourBuildFlags change.',
  section: 'Generation Pipeline',
  tags: ['buildContours', 'maxSimplificationError', 'ContourBuildFlags', 'createSimplifiedContoursHelper'],
  docs: ['repo/README.md', 'repo/src/generate/contour-set.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
