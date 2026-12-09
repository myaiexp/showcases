// Types for @blockly/suggested-blocks, which ships none
declare module '@blockly/suggested-blocks' {
  import * as Blockly from 'blockly';
  export function init(workspace: Blockly.WorkspaceSvg, numBlocksPerCategory?: number, waitForFinishedLoading?: boolean): void;
}
