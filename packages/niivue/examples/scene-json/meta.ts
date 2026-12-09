// niivue example: The Scene as JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The Scene as JSON',
  summary:
    'nv.json() returns the whole scene as a plain object: options, camera, volumes, meshes and a preview image. Change the view and press the button to see what it holds.',
  section: 'Documents',
  tags: ['json', 'ExportDocumentData', 'opts', 'scene'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/types.ts',
    'repo/packages/niivue/src/nvdocument.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
