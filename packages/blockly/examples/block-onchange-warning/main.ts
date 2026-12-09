// setOnChange makes a block validate itself on every change
import * as Blockly from 'blockly';
import { toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'apev_valve',
    message0: 'open valve %1 percent',
    args0: [{ type: 'input_value', name: 'PERCENT', check: 'Number' }],
    previousStatement: null,
    nextStatement: null,
    extensions: ['apev_needs_input'],
    colour: 20,
  },
]);
// The docs' pattern: the extension installs an onchange that sets or clears a warning.
Blockly.Extensions.register('apev_needs_input', function (this: Blockly.Block) {
  this.setOnChange(() => {
    this.setWarningText(this.getInput('PERCENT')?.connection?.targetBlock() ? null : 'Must have an input block.');
  });
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag a number into the valve and watch the warning go away." });
  const tb = { kind: 'flyoutToolbox', contents: [{ kind: 'block', type: 'apev_valve' }, { kind: 'block', type: 'math_number', fields: { NUM: 40 } }] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: tb as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [{ type: 'apev_valve', x: 40, y: 40 }] } }, workspace);
  stage.demo(1700, (i) => {
    const valve = workspace.getBlocksByType('apev_valve')[0]!;
    const child = valve.getInput('PERCENT')!.connection!.targetBlock();
    if (child) child.dispose(false);
    else Blockly.serialization.blocks.append({ type: 'math_number', fields: { NUM: 10 + i } }, workspace).outputConnection!.connect(valve.getInput('PERCENT')!.connection!);
  });
  void toolbox;

  return stage.dispose;
}
