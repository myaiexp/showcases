// blockly example: Custom Field: Star Rating
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Field: Star Rating',
  summary:
    'A new field type in a few methods: a constructor, class validation, fromJson plus registration, getDisplayText_ for the on-block look, and showEditor_ that steps the rating when clicked.',
  section: 'Custom Fields',
  tags: ['Blockly.Field', 'fieldRegistry.register', 'fromJson', 'doClassValidation_', 'getDisplayText_', 'showEditor_', 'SERIALIZABLE'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/customizing-fields/creating.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/customizing-fields/overview.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/anatomy-of-a-field.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
