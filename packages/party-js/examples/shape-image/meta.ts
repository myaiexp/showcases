// party-js example: Image shapes from canvases
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image shapes from canvases',
  summary:
    'Particles drawn from three pictures painted on canvases and handed to the image shape. They keep their own colours and aspect ratio, ignore the particle colour and lighting, and fade.',
  section: 'Shapes',
  tags: ['ImageShape', 'CanvasImageSource'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/src/shapes/image.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
