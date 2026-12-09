// A multi-line text field with a maxLines limit and escaped newlines in code
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import { registerFieldMultilineInput } from '@blockly/field-multilineinput';

registerFieldMultilineInput();

Blockly.defineBlocksWithJsonArray([
  { type: 'fpml_note', message0: 'pin note %1', args0: [{ type: 'field_multilinetext', name: 'TEXT', text: 'Buy milk\nCall Sam\nBook the dentist', maxLines: 4 }], previousStatement: null, nextStatement: null, colour: 50 },
]);
// A multiline value needs multiline_quote_ so the newlines are escaped for the language.
javascriptGenerator.forBlock['fpml_note'] = (b, g) => `pin(${g.multiline_quote_(b.getFieldValue('TEXT'))});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Click the text; Shift+Enter adds a line, Enter commits.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fpml_note', x: 24, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const notes = ['Buy milk\nCall Sam\nBook the dentist', 'Water the ferns', 'Stand-up 9:00\nDemo 14:00\nRetro 16:00\nDrinks 17:30\nHome', 'Pay rent\nRenew passport'];
  stage.demo(1500, (i) => block.setFieldValue(notes[i % notes.length]!, 'TEXT'));
  return stage.dispose;
}
