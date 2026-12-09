// The plus-minus plugin blocks for if, join and list, installed while mounted
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
// Order matters: snapshot the core definitions, let the plugin replace them, then swap back.
import './stock.ts';
import '@blockly/block-plus-minus';
import { usePlusMinus, useStock } from './swap.ts';

type Plus = Blockly.Block & { plus(): void; minus(): void };
const say = (t: string) => ({ block: { type: 'text', fields: { TEXT: t } } });
const state = {
  blocks: {
    languageVersion: 0,
    blocks: [
      { type: 'controls_if', x: 24, y: 24, extraState: { elseIfCount: 1, hasElse: true }, inputs: { IF0: { block: { type: 'logic_boolean', fields: { BOOL: 'TRUE' } } }, DO0: { block: { type: 'text_print', inputs: { TEXT: say('first') } } } } },
      { type: 'text_print', x: 24, y: 220, inputs: { TEXT: { block: { type: 'text_join', extraState: { itemCount: 2 }, inputs: { ADD0: say('Hello, '), ADD1: say('world') } } } } },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 460, hint: 'Click + and - on the blocks to add and remove else-if branches and join items.' });
  usePlusMinus();
  stage.onDispose(useStock);
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.8 : 1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 320);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const blocks = () => workspace.getAllBlocks().filter((b) => b.type === "controls_if" || b.type === "text_join") as unknown as Plus[];
  stage.demo(1100, (i) => {
    const b = blocks()[i % 2]!;
    // The plugin's blocks expose plus() and minus(), which the buttons call.
    if (Math.floor(i / 2) % 4 < 2) b.plus();
    else b.minus();
    update();
  });
  return stage.dispose;
}
