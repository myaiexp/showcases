// univer example: Resize, move and delete an image
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Resize, move and delete an image",
  summary: "getImages() lists the floating images, toBuilder() starts from one, and updateImages() applies the changed copy; deleteImages() removes it. The card animates the width and then removes the image.",
  section: "Images",
  tags: ['getImages', 'getImageById', 'toBuilder', 'updateImages', 'deleteImages', 'setWidth'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/images-md.md',
    'pages/docs-univer-ai/reference/facade/over-grid-image-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
