// blockly example: Slider Field Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slider Field Plugin',
  summary:
    'FieldSlider, a number field with a slider in its editor. It takes the same min, max and precision as FieldNumber; here a brightness and a volume slider control a lamp.',
  section: 'Field Plugins',
  tags: ['FieldSlider', 'field_slider', 'min', 'max', 'precision'],
  docs: [
    'repo/packages/plugins/field-slider/README.md',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/number.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
