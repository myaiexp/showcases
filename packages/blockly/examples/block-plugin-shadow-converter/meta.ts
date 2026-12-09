// blockly example: Shadow Block Converter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shadow Block Converter',
  summary:
    'With shadowBlockConversionChangeListener added to the workspace, editing a shadow block turns it into a real block. Delete or move it and the shadow default returns, so shadows behave as persistent default values.',
  section: 'Block Plugins',
  tags: ['shadowBlockConversionChangeListener', 'isShadow', 'addChangeListener', 'shadow blocks'],
  docs: [
    'repo/packages/plugins/shadow-block-converter/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
