// blockly example: Image Dropdown Options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image Dropdown Options',
  summary:
    'A dropdown whose options are images (generated as inline SVG, no files) next to a text option. Each option carries src, width, height and alt.',
  section: 'Fields',
  tags: ['FieldDropdown', 'image options', 'src', 'alt', 'width', 'height'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/dropdown.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
