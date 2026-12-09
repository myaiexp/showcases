// The typed variable modal package ships no type definitions
declare module '@blockly/plugin-typed-variable-modal' {
  import type * as Blockly from 'blockly';
  export class TypedVariableModal {
    constructor(workspace: Blockly.WorkspaceSvg, callbackName: string, types: [string, string][]);
    init(): void;
    show(): void;
    hide(): void;
    dispose(): void;
  }
}
