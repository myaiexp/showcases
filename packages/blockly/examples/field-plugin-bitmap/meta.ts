// blockly example: Bitmap Field Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bitmap Field Plugin',
  summary:
    'A pixel-art field from @blockly/field-bitmap: a 7x7 grid edited in a popup, with custom colours and the randomize/clear buttons. The value is a 2D array of 0s and 1s, which the generator turns into an array literal.',
  section: 'Field Plugins',
  tags: ['FieldBitmap', 'field_bitmap', 'value', 'colours', 'buttons', 'fieldHeight', 'width', 'height'],
  docs: [
    'repo/packages/plugins/field-bitmap/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
