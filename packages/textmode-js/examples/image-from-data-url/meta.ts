// textmode-js example: Image from a data URL
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image from a data URL',
  summary:
    'A sunset painted on a 2D canvas is turned into a data: URL, loaded with loadImage() and drawn with image(), fitted to the grid. The characters() ramp decides which glyph each cell gets from the picture\'s brightness; change it to see the same image in a different texture.',
  section: 'Media Sources',
  tags: ['loadImage', 'image', 'characters', 'TextmodeImage'],
  docs: ['repo/docs/media-sources.md', 'repo/docs/media-conversion.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
