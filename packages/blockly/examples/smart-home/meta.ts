// blockly example: Smart Home Rules
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Smart Home Rules',
  summary:
    'An event-driven rules editor: trigger blocks get hats from a theme with startHats, and a custom code generator (scrub_ joins each stack) turns every rule into JSON. A simulated house runs the rules through a day, lighting each rule block as it fires.',
  section: 'Highlights',
  tags: ['CodeGenerator', 'forBlock', 'scrub_', 'statementToCode', 'blockToCode', 'startHats', 'Theme.defineTheme', 'getTopBlocks', 'addChangeListener', 'highlightBlock', 'field_number', 'field_dropdown'],
  docs: [
    'repo/packages/docs/docs/codelabs/custom-generator/the-basics.mdx',
    'repo/packages/docs/docs/codelabs/custom-generator/block-generator-overview.mdx',
    'repo/packages/docs/docs/codelabs/custom-generator/generating-a-stack.mdx',
    'repo/packages/docs/docs/guides/configure/appearance/themes.mdx',
    'repo/packages/docs/docs/guides/design/applications.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/structure-json.mdx',
    'repo/packages/docs/docs/guides/configure/events.mdx',
    'repo/packages/docs/docs/guides/configure/toolboxes/flyout.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
