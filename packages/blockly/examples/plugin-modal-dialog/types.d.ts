// Types for @blockly/plugin-modal, which ships none
declare module '@blockly/plugin-modal' {
  import * as Blockly from 'blockly';
  export class Modal {
    constructor(title: string, workspace: Blockly.WorkspaceSvg);
    shouldCloseOnOverlayClick: boolean;
    shouldCloseOnEsc: boolean;
    init(): void;
    dispose(): void;
    show(): void;
    hide(): void;
    protected renderContent_(contentContainer: HTMLElement): void;
  }
}
