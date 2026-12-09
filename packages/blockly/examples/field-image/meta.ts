// blockly example: Image Field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image Field',
  summary:
    'A static image on a block, with a click handler: clicking the weather icon cycles it. Image fields store the src as their value and the alt string as text.',
  section: 'Fields',
  tags: ['field_image', 'FieldImage', 'src', 'alt', 'onClick', 'setValue'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/image.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
