// niivue example: Fibre Directions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fibre Directions',
  summary:
    'Diffusion directions: the principal eigenvector V1 shown in direction colours and modulated by fractional anisotropy with setModulationImage, with isV1SliceShader switching to line glyphs.',
  section: 'Highlights',
  tags: ['setModulationImage', 'loadImgV1', 'isV1SliceShader', 'cal_min', 'updateGLVolume'],
  docs: [
    'repo/packages/docs/docs/thresholding.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvdocument.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
