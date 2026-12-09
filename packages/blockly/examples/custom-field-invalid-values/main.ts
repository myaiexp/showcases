// A custom field that shows a rejected value in red but keeps the last good one
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

class FieldVolume extends Blockly.Field<number> {
  private shown: string | null = null;
  constructor(value?: number) {
    super(value ?? 50);
    this.SERIALIZABLE = true;
  }
  static override fromJson(options: Blockly.FieldConfig & { value?: number }) {
    return new FieldVolume(options.value);
  }
  protected override doClassValidation_(v?: unknown): number | null {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
  }
  protected override doValueUpdate_(v: number): void {
    super.doValueUpdate_(v);
    this.shown = null; // a valid value clears the error display
  }
  // Rejected values arrive here. Never store them; remember them for display and re-render.
  protected override doValueInvalid_(v: unknown): void {
    this.shown = String(v);
    this.isDirty_ = true;
  }
  protected override getDisplayText_(): string {
    return this.shown !== null ? `${this.shown}?` : `${this.getValue()}%`;
  }
  protected override render_(): void {
    super.render_();
    this.getTextElement().style.fill = this.shown !== null ? '#ff6b6b' : '';
  }
}
Blockly.fieldRegistry.register('field_cfvolume', FieldVolume);

Blockly.defineBlocksWithJsonArray([
  { type: 'cfvolume_set', message0: 'set speaker volume to %1', args0: [{ type: 'field_cfvolume', name: 'VOL', value: 40 }], previousStatement: null, nextStatement: null, colour: 260 },
]);
javascriptGenerator.forBlock['cfvolume_set'] = (b) => `speaker.volume = ${b.getFieldValue('VOL')};\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'The code always gets the last valid value, even while the block shows a bad one.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'cfvolume_set', x: 30, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const tries = ['35', '150', '80', 'loud', '-5', '20'];
  stage.demo(1100, (i) => {
    block.setFieldValue(tries[i % tries.length]!, 'VOL');
    update();
  });
  return stage.dispose;
}
