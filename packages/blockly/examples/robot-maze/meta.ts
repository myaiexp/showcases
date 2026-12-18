// blockly example: Robot Maze
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Robot Maze',
  summary:
    'A puzzle-game editor: four robot blocks (move, turn, an if-path-else with two statement inputs, a repeat-until-goal loop) and the right-hand-rule program built from them. It runs one lit block per tick in JS-Interpreter, with an infinite-loop trap, while the robot walks a freshly carved maze.',
  section: 'Highlights',
  tags: [
    'defineBlocksWithJsonArray',
    'input_statement',
    'message1',
    'statementToCode',
    'addLoopTrap',
    'INFINITE_LOOP_TRAP',
    'STATEMENT_PREFIX',
    'highlightBlock',
    'maxInstances',
    'deletable',
    'flyoutToolbox',
  ],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/structure-json.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/block-code.mdx',
    'repo/packages/docs/docs/guides/app-integration/running-javascript.mdx',
    'repo/packages/docs/docs/guides/configure/configuration_struct.mdx',
    'repo/packages/docs/docs/guides/configure/toolboxes/flyout.mdx',
    'repo/packages/docs/docs/guides/configure/toolboxes/preset.mdx',
    'repo/packages/docs/docs/guides/design/education.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/block-state.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
