// niivue example: Save a Document
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Save a Document',
  summary:
    'saveDocument writes the scene to an .nvd file: images, meshes, options and camera, optionally gzip-compressed and with or without the images and a preview picture. Opening that file later restores the scene.',
  section: 'Documents',
  tags: ['saveDocument', 'embedImages', 'embedPreview'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
