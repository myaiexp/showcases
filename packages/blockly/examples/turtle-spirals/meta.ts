// blockly example: Turtle Spirals
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Turtle Spirals',
  summary:
    'Five custom turtle blocks defined in JSON, one with the colour-field plugin, each generating a call to a drawing API. A loop of them runs in JS-Interpreter a few blocks per frame, lighting each block as it draws a rainbow spiral; change the turn angle and draw again.',
  section: 'Highlights',
  tags: [
    'defineBlocksWithJsonArray',
    'forBlock',
    'valueToCode',
    'Order',
    'field_colour',
    'field_number',
    'categoryToolbox',
    'STATEMENT_PREFIX',
    'highlightBlock',
    'createNativeFunction',
    'getBlockById',
    'setFieldValue',
  ],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/structure-json.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/top-level-connections.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/block-code.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/operator-precedence.mdx',
    'repo/packages/docs/docs/guides/app-integration/running-javascript.mdx',
    'repo/packages/docs/docs/guides/configure/toolboxes/category.mdx',
    'repo/packages/docs/docs/guides/configure/toolboxes/preset.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/number.mdx',
    'repo/packages/plugins/field-colour/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
