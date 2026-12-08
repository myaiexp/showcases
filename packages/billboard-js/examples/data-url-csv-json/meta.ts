// billboard-js example: Data: url with csv and json
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Data: url with csv and json',
  summary:
    'data.url loads a file and data.mimeType says how to read it. Both charts here read an in-memory Blob URL, one CSV and one JSON, so nothing leaves the page.',
  section: 'Data',
  tags: ['data.url', 'data.mimeType', 'Blob', 'URL.createObjectURL'],
  docs: [
    'repo/src/config/Options/data/data.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
