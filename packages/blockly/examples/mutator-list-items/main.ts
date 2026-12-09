// A shopping-list block with the default mutator bubble and saveConnections
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// The sub-blocks that only exist inside the mutator bubble.
Blockly.defineBlocksWithJsonArray([
  { type: 'mli_container', message0: 'items %1 %2', args0: [{ type: 'input_dummy' }, { type: 'input_statement', name: 'STACK' }], colour: 60, enableContextMenu: false },
  { type: 'mli_item', message0: 'item', previousStatement: null, nextStatement: null, colour: 60, enableContextMenu: false },
  { type: 'mli_list', message0: 'shopping list', output: 'Array', mutator: 'mli_mutator', colour: 60 },
]);

const MUTATOR = {
  itemCount_: 0,
  // Serialization: the shape is saved as { itemCount }.
  saveExtraState(this: any) {
    return { itemCount: this.itemCount_ };
  },
  loadExtraState(this: any, state: { itemCount: number }) {
    this.itemCount_ = state.itemCount;
    this.updateShape_();
  },
  // "Explode" the block: one item sub-block per input.
  decompose(this: any, workspace: Blockly.WorkspaceSvg) {
    const top = workspace.newBlock('mli_container');
    top.initSvg();
    let conn = top.getInput('STACK')!.connection!;
    for (let i = 0; i < this.itemCount_; i++) {
      const item = workspace.newBlock('mli_item');
      item.initSvg();
      conn.connect(item.previousConnection!);
      conn = item.nextConnection!;
    }
    return top;
  },
  // Remember which child sits on which input before compose rebuilds them.
  saveConnections(this: any, top: Blockly.Block) {
    let item: any = top.getInputTargetBlock('STACK');
    let i = 0;
    while (item) {
      item.valueConnection_ = this.getInput(`ADD${i++}`)?.connection.targetConnection ?? null;
      item = item.nextConnection?.targetBlock();
    }
  },
  compose(this: any, top: Blockly.Block) {
    let item: any = top.getInputTargetBlock('STACK');
    const kept: (Blockly.Connection | null)[] = [];
    while (item && !item.isInsertionMarker()) {
      kept.push(item.valueConnection_ ?? null);
      item = item.nextConnection?.targetBlock();
    }
    for (let i = 0; i < this.itemCount_; i++) {
      const c = this.getInput(`ADD${i}`)?.connection.targetConnection;
      if (c && !kept.includes(c)) c.disconnect();
    }
    this.itemCount_ = kept.length;
    this.updateShape_();
    kept.forEach((c, i) => c?.reconnect(this, `ADD${i}`));
  },
  updateShape_(this: any) {
    for (let i = 0; i < this.itemCount_; i++) {
      if (!this.getInput(`ADD${i}`)) this.appendValueInput(`ADD${i}`).setAlign(Blockly.inputs.Align.RIGHT);
    }
    for (let i = this.itemCount_; this.getInput(`ADD${i}`); i++) this.removeInput(`ADD${i}`);
  },
};
// The helper runs on every new block: start with two items. The last argument lists the
// block types shown in the mutator's flyout.
Blockly.Extensions.registerMutator('mli_mutator', MUTATOR, function (this: any) {
  this.itemCount_ = 2;
  this.updateShape_();
}, ['mli_item']);

javascriptGenerator.forBlock['mli_list'] = (b: any, g) => {
  const items = Array.from({ length: b.itemCount_ }, (_, i) => g.valueToCode(b, `ADD${i}`, Order.NONE) || 'null');
  return [`[${items.join(', ')}]`, Order.ATOMIC];
};

const txt = (t: string) => ({ block: { type: 'text', fields: { TEXT: t } } });
const state = {
  blocks: { languageVersion: 0, blocks: [{ type: 'mli_list', x: 24, y: 24, extraState: { itemCount: 3 }, inputs: { ADD0: txt('milk'), ADD1: txt('eggs'), ADD2: txt('bread') } }] },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 440, hint: 'Click the gear, then drag item blocks in and out of the stack: the inputs and their children follow.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.8 : 1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const list = workspace.getTopBlocks()[0]! as Blockly.BlockSvg;
  const code = stage.code('JavaScript', stage.preview ? 220 : 280);
  const json = stage.code('extraState', stage.preview ? 220 : 280);
  const update = () => {
    code.textContent = javascriptGenerator.workspaceToCode(workspace);
    json.textContent = JSON.stringify(Blockly.serialization.blocks.save(list)?.extraState);
  };
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  // Cards open the bubble and add or drop an item, as a user would in the mutator.
  const icon = list.getIcon(Blockly.icons.IconType.MUTATOR) as Blockly.icons.MutatorIcon;
  const words = ['milk', 'oat milk', 'butter', 'yoghurt'];
  stage.demo(2200, (i) => {
    void icon.setBubbleVisible(i % 2 === 0);
    list.getInputTargetBlock('ADD0')?.setFieldValue(words[i % words.length]!, 'TEXT');
    update();
  });
  return stage.dispose;
}
