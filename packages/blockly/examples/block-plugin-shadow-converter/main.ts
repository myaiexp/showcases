// Editing a shadow block turns it into a real block that can be moved
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import { shadowBlockConversionChangeListener } from '@blockly/shadow-block-converter';

const state = {
  blocks: {
    languageVersion: 0,
    blocks: [
      { type: 'text_print', x: 24, y: 24, inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'default greeting' } } } } },
      { type: 'math_arithmetic', x: 24, y: 120, fields: { OP: 'ADD' }, inputs: { A: { shadow: { type: 'math_number', fields: { NUM: 1 } } }, B: { shadow: { type: 'math_number', fields: { NUM: 2 } } } } },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Edit a default value: it becomes a real block (the state beside the workspace shows it).' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  // The plugin is one change listener: edited shadows are replaced by regular blocks.
  workspace.addChangeListener(shadowBlockConversionChangeListener);
  Blockly.serialization.workspaces.load(state, workspace);
  const info = stage.code('Blocks and whether they are shadows', stage.preview ? 240 : 320);
  const update = () => (info.textContent = workspace.getAllBlocks(true).filter((b) => b.type === 'text' || b.type === 'math_number').map((b) => `${b.type.padEnd(12)} ${b.isShadow() ? 'shadow' : 'REAL block'}  ${b.getFieldValue('TEXT') ?? b.getFieldValue('NUM')}`).join('\n'));
  workspace.addChangeListener(() => update());
  update();
  const edits: [string, string, string][] = [['text', 'TEXT', 'hello there'], ['math_number', 'NUM', '7'], ['text', 'TEXT', 'bye']];
  stage.demo(1600, (i) => {
    const [type, field, v] = edits[i % edits.length]!;
    const target = workspace.getAllBlocks(true).find((b) => b.type === type);
    target?.setFieldValue(v, field);
    if (i % 3 === 2) target?.dispose(false); // deleting the real block brings the shadow back
  });
  return stage.dispose;
}
