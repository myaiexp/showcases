// g2 example: Image mark with painted icons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image mark with painted icons',
  summary:
    'The image mark places a picture per datum from its src channel; the pictures are painted with canvas and passed as data URLs, so no file is requested.',
  section: 'Mark',
  tags: ['image', 'encode.src', 'encode.x', 'encode.y', 'data URL'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/image.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
