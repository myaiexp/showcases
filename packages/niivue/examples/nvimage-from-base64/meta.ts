// niivue example: NVImage.loadFromBase64
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'NVImage.loadFromBase64',
  summary:
    'A base64 string holding a whole NIfTI file becomes an NVImage with NVImage.loadFromBase64; the name\'s extension tells Niivue the format.',
  section: 'Loading',
  tags: ['NVImage.loadFromBase64', 'addVolume', 'base64'],
  docs: ['repo/packages/docs/docs/loading.mdx', 'repo/packages/niivue/src/nvimage/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
