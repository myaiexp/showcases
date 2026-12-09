// niivue example: Modulate One Image by Another
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Modulate One Image by Another',
  summary:
    'setModulationImage weights a target image by a second one. Here a map of principal diffusion directions (V1, shown as colour) is faded by fractional anisotropy (FA), so only well-ordered white matter keeps its colour.',
  section: 'Thresholding',
  tags: ['setModulationImage', 'loadImgV1', 'cal_min', 'modulateAlpha'],
  docs: ['repo/packages/docs/docs/thresholding.mdx', 'repo/packages/niivue/src/niivue/index.ts', 'repo/packages/niivue/src/nvimage/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
