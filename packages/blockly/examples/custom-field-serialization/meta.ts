// blockly example: Custom Field: Multi-Part Value and State
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Field: Multi-Part Value and State',
  summary:
    'A map-pin field whose value is an object {x, y}. It validates each part, overrides getText, and implements saveState/loadState so the saved workspace JSON holds the whole object.',
  section: 'Custom Fields',
  tags: ['saveState', 'loadState', 'doClassValidation_', 'getText', 'Blockly.Field', 'serialization.workspaces.save'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/customizing-fields/creating.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/anatomy-of-a-field.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
