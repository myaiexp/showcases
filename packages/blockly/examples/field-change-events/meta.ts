// blockly example: Field Change Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Field Change Events',
  summary:
    'A listener on the workspace that reports every field edit as a BlockChange event with element, name, oldValue and newValue. A thermostat block changes by timer and by hand.',
  section: 'Fields',
  tags: ['Events.BLOCK_CHANGE', 'addChangeListener', 'event.oldValue', 'event.newValue', 'isUiEvent'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/anatomy-of-a-field.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/lifecycle.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/validators.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
