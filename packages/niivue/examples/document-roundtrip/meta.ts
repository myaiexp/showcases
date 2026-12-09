// niivue example: Copy a Scene With a Document
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Copy a Scene With a Document',
  summary:
    'A scene can be exported with json(), turned back into an NVDocument with NVDocument.loadFromJSON and loaded into another viewer with loadDocument, which then shows the same volumes, colormaps and camera.',
  section: 'Documents',
  tags: ['json', 'NVDocument', 'loadFromJSON', 'loadDocument'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvdocument.ts',
    'repo/packages/niivue/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
