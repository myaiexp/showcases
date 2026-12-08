// pts example: Pixel Mosaic
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pixel Mosaic',
  summary:
    'A landscape painted in code is loaded with Img.load, then Img.pixel reads the colour under each point of a Create.gridPts grid. Every sample becomes a disc of that colour, sized by brightness and swelling near the pointer.',
  section: 'Image',
  tags: ['Img.load', 'Img.pixel', 'Create.gridPts', 'Rectangle.fromTopLeft'],
  docs: ['repo/docs.md', 'repo/guide/md/_0900_Image.md', 'repo/src/Image.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
