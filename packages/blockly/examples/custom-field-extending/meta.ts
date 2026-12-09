// blockly example: Custom Field: Extending Text Input
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Field: Extending Text Input',
  summary:
    'A licence-plate field made by subclassing FieldTextInput and overriding only its class validator: input is uppercased, stripped of everything but letters and digits and cut to seven characters.',
  section: 'Custom Fields',
  tags: ['FieldTextInput', 'extends', 'doClassValidation_', 'fieldRegistry.register', 'fromJson'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/customizing-fields/extending.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/customizing-fields/creating.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
