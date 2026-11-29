// hyperframes example: Crop and fit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Crop and fit',
  summary:
    'One 16:9 painting in three portrait frames: object-fit cover crops the centre, contain letterboxes the whole picture, and a tweened object-position pans a cover crop from the right edge to the left. Cropping is plain CSS on the img clip, so the file itself never changes.',
  section: 'Media',
  tags: ['object-fit', 'object-position', 'img', 'class=clip', 'crop'],
  docs: [
    'repo/docs/guides/video-components.mdx',
    'repo/docs/guides/media.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
