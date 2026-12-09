// A Modal subclass shows a dialog over the workspace
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import { Modal } from '@blockly/plugin-modal';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

class HelpModal extends Modal {
  protected override renderContent_(container: HTMLElement) {
    const p = document.createElement('p');
    p.textContent = 'Drag blocks from the toolbox. The fan turns on above 24 degrees.';
    p.style.cssText = 'margin:8px 0;font-size:14px';
    container.append(p);
  }
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Press Show help." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true, wheel: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const modal = new HelpModal('How this works', workspace);
  modal.init();
  stage.onDispose(() => { modal.hide(); modal.dispose(); });
  stage.button('Show help', { onClick: () => modal.show() });
  stage.demo(2000, (i) => (i % 2 === 0 ? modal.show() : modal.hide()));

  return stage.dispose;
}
