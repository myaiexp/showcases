// opentype-js example: Save as OTF
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Save as OTF',
  summary:
    'A crafted font through Font.toArrayBuffer: its byte count, the OTTO signature and the table directory as a hex dump, and a full-view button that downloads it with the README’s Blob and link recipe.',
  section: 'Saving',
  tags: ['Font.toArrayBuffer', 'Blob', 'URL.createObjectURL', 'OTTO'],
  docs: ['repo/README.md', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
