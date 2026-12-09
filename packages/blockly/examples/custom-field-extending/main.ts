// A licence-plate field made by subclassing the text input class validator
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

class FieldPlate extends Blockly.FieldTextInput {
  // The class validator gatekeeps every value, so local validators only see clean plates.
  protected override doClassValidation_(newValue?: unknown): string | null {
    if (newValue === null || newValue === undefined) return null;
    return String(newValue).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
  }
  static override fromJson(options: Blockly.FieldTextInputFromJsonConfig) {
    return new FieldPlate(options.text);
  }
}
Blockly.fieldRegistry.register('field_cfplate', FieldPlate);

Blockly.defineBlocksWithJsonArray([
  {
    type: 'cfplate_barrier',
    message0: 'open the barrier for plate %1',
    args0: [{ type: 'field_cfplate', name: 'PLATE', text: 'ABC123' }],
    previousStatement: null,
    nextStatement: null,
    colour: 220,
  },
]);
javascriptGenerator.forBlock['cfplate_barrier'] = (b, g) => `openBarrier(${g.quote_(b.getFieldValue('PLATE'))});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Type "ab-12 cd e" and press Enter: only AB12CDE is kept.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'cfplate_barrier', x: 30, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const typed = ['ab-12 cd e', 'xyz 9', 'long plate number 1', 'k7-m3'];
  stage.demo(1300, (i) => {
    block.setFieldValue(typed[i % typed.length]!, 'PLATE');
    stage.say(`typed "${typed[i % typed.length]}"`);
  });
  return stage.dispose;
}
