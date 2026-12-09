// If, join and list blocks that grow a spare input as a block is dragged near
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import * as BlockDynamicConnection from '@blockly/block-dynamic-connection';

// The plugin defines the blocks but no generators: this one joins every filled ADDn input.
javascriptGenerator.forBlock['dynamic_text_join'] = (block, generator) => {
  const parts = block.inputList.filter((i) => i.name.startsWith('ADD')).map((i) => generator.valueToCode(block, i.name, Order.ADDITION)).filter(Boolean);
  return [parts.length ? `'' + ${parts.join(' + ')}` : "''", Order.ADDITION];
};

const state = {
  blocks: {
    languageVersion: 0,
    blocks: [
      { type: 'text_print', x: 24, y: 24, inputs: { TEXT: { block: { type: 'dynamic_text_join', inputs: { ADD0: { block: { type: 'text', fields: { TEXT: 'tea' } } }, ADD1: { block: { type: 'text', fields: { TEXT: ' & ' } } } } } } } },
      { type: 'text', x: 24, y: 190, fields: { TEXT: 'toast' } },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'Drag the loose text toward the join block: a spare input appears for it.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      zoom: { startScale: stage.preview ? 0.9 : 1.1 },
      // Decorate the stock previewer so dragging near the last input adds one more.
      plugins: { connectionPreviewer: BlockDynamicConnection.decoratePreviewer(Blockly.InsertionMarkerPreviewer) },
    }),
  );
  // Finalise (drop the unused trailing inputs) after each change.
  workspace.addChangeListener(BlockDynamicConnection.finalizeConnections);
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const join = workspace.getAllBlocks().find((b) => b.type === 'dynamic_text_join') as Blockly.BlockSvg;
  const loose = workspace.getTopBlocks().find((b) => b.type === 'text') as Blockly.BlockSvg;
  // Cards act out a drag: announce a pending connection, then connect and finalise.
  stage.demo(1800, (i) => {
    if (!BlockDynamicConnection.blockIsDynamic(join)) return;
    if (i % 2 === 0) {
      const last = join.inputList[join.inputList.length - 1]!.connection as Blockly.RenderedConnection;
      join.onPendingConnection(last);
      stage.say('dragging near the last input: a new one appears');
    } else {
      join.finalizeConnections();
      stage.say('dropped: unused inputs are removed');
    }
    update();
    void loose;
  });
  return stage.dispose;
}
