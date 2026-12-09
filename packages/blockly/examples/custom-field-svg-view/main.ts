// A battery-gauge field that draws its own SVG bar and reads JSON options
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const BAR = 70;

class FieldGauge extends Blockly.Field<number> {
  private bar: SVGRectElement | null = null;
  private max = 100;
  constructor(value?: number, max?: number) {
    super(value ?? 0);
    this.max = max ?? 100;
    this.SERIALIZABLE = true;
  }
  // The JSON options bag arrives here: {type, name, value, max}.
  static override fromJson(options: Blockly.FieldConfig & { value?: number; max?: number }) {
    return new FieldGauge(options.value, options.max);
  }
  protected override doClassValidation_(v?: unknown): number | null {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(Math.max(n, 0), (this as unknown as { max?: number }).max ?? 100) : null;
  }
  // Create the DOM once. Everything goes inside fieldGroup_ so Blockly can dispose it.
  protected override initView(): void {
    this.createBorderRect_();
    this.bar = Blockly.utils.dom.createSvgElement(Blockly.utils.Svg.RECT, { x: 4, y: 4, height: 10, rx: 3, fill: '#4caf50' }, this.fieldGroup_);
  }
  // Update attributes only, and always report the size.
  protected override render_(): void {
    const ratio = (this.getValue() ?? 0) / this.max;
    this.bar?.setAttribute('width', String(Math.max(1, BAR * ratio)));
    this.bar?.setAttribute('fill', ratio < 0.25 ? '#e53935' : ratio < 0.5 ? '#fb8c00' : '#4caf50');
    this.size_.width = BAR + 8;
    this.size_.height = 18;
    this.borderRect_?.setAttribute('width', String(this.size_.width));
    this.borderRect_?.setAttribute('height', '18');
  }
  protected override showEditor_(): void {
    this.setValue(((this.getValue() ?? 0) + this.max / 4) % (this.max + 1));
  }
}
Blockly.fieldRegistry.register('field_cfgauge', FieldGauge);

Blockly.defineBlocksWithJsonArray([
  {
    type: 'cfgauge_charge',
    message0: 'charge phone until battery %1 of %2 %%',
    args0: [{ type: 'field_cfgauge', name: 'LEVEL', value: 60, max: 100 }, { type: 'field_label', text: '100' }],
    previousStatement: null,
    nextStatement: null,
    colour: 140,
  },
]);
javascriptGenerator.forBlock['cfgauge_charge'] = (b) => `chargeUntil(${b.getFieldValue('LEVEL')});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Click the bar to raise the level by a quarter.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'cfgauge_charge', x: 30, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(700, (i) => block.setFieldValue(String((i * 15) % 105), 'LEVEL'));
  return stage.dispose;
}
