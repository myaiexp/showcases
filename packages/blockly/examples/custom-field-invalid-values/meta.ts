// blockly example: Custom Field: Showing Invalid Values
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Field: Showing Invalid Values',
  summary:
    'A volume field that overrides doValueInvalid_ so a rejected value (150, \'loud\') is still displayed, in red, while the stored value stays the last valid one.',
  section: 'Custom Fields',
  tags: ['doValueInvalid_', 'doValueUpdate_', 'isDirty_', 'doClassValidation_', 'getDisplayText_'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/customizing-fields/creating.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
