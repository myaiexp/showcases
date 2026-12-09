// A custom field with a button-grid editor shown in the DropDownDiv
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SLOTS = ['09:00', '10:30', '12:00', '13:30', '15:00', '16:30'];

class FieldSlot extends Blockly.Field<string> {
  private abort: AbortController | null = null;
  constructor(value?: string, validator?: Blockly.FieldValidator<string>) {
    super(value ?? SLOTS[0]!, validator);
    this.SERIALIZABLE = true;
  }
  static override fromJson(options: Blockly.FieldConfig & { value?: string }) {
    return new FieldSlot(options.value);
  }
  protected override doClassValidation_(v?: unknown): string | null {
    return SLOTS.includes(String(v)) ? String(v) : null;
  }
  protected override showEditor_(): void {
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,64px);gap:4px;padding:6px';
    this.abort = new AbortController();
    for (const slot of SLOTS) {
      const b = document.createElement('button');
      b.textContent = slot;
      b.style.cssText = `padding:6px;border-radius:4px;border:1px solid #555;cursor:pointer;font-weight:${slot === this.getValue() ? 700 : 400}`;
      b.addEventListener('click', () => {
        this.setValue(slot);
        Blockly.DropDownDiv.hideIfOwner(this as unknown as Blockly.Field);
      }, { signal: this.abort.signal });
      grid.append(b);
    }
    Blockly.DropDownDiv.getContentDiv().append(grid);
    Blockly.DropDownDiv.setColour('#f4efe6', '#c9bda4');
    // Always pass a dispose callback: it runs when the editor closes.
    Blockly.DropDownDiv.showPositionedByField(this as unknown as Blockly.Field, () => this.abort?.abort());
  }
}
Blockly.fieldRegistry.register('field_cfslot', FieldSlot);

Blockly.defineBlocksWithJsonArray([
  { type: 'cfslot_appointment', message0: 'book dentist at %1', args0: [{ type: 'field_cfslot', name: 'SLOT', value: '10:30' }], previousStatement: null, nextStatement: null, colour: 190 },
]);
javascriptGenerator.forBlock['cfslot_appointment'] = (b) => `book('dentist', '${b.getFieldValue('SLOT')}');\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Click the time: the editor is a custom button grid.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'cfslot_appointment', x: 30, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1100, (i) => block.setFieldValue(SLOTS[i % SLOTS.length]!, 'SLOT'));
  return stage.dispose;
}
