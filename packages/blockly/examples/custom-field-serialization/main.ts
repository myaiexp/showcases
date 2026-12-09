// A map-pin field with an object value and its own saveState and loadState
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Pin { x: number; y: number }

class FieldPin extends Blockly.Field<Pin> {
  constructor(value?: Pin, validator?: Blockly.FieldValidator<Pin>) {
    super(value ?? { x: 0, y: 0 }, validator);
    this.SERIALIZABLE = true;
  }
  static override fromJson(options: Blockly.FieldConfig & { x?: number; y?: number }) {
    return new FieldPin({ x: options.x ?? 0, y: options.y ?? 0 });
  }
  // Each part is clamped to a 0..9 grid; anything that is not a pair is rejected.
  protected override doClassValidation_(v?: unknown): Pin | null {
    const p = v as Partial<Pin> | null;
    if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') return null;
    return { x: Math.min(9, Math.max(0, Math.round(p.x))), y: Math.min(9, Math.max(0, Math.round(p.y))) };
  }
  protected override getDisplayText_(): string {
    return `📍 ${'ABCDEFGHIJ'[this.getValue()!.x]}${this.getValue()!.y + 1}`;
  }
  protected override showEditor_(): void {
    const { x, y } = this.getValue()!;
    this.setValue({ x: (x + 1) % 10, y: x === 9 ? (y + 1) % 10 : y });
  }
  // The default would work for plain values; an object benefits from being explicit.
  override saveState() {
    return { ...this.getValue() };
  }
  override loadState(state: Pin) {
    this.setValue({ x: state.x, y: state.y });
  }
}
Blockly.fieldRegistry.register('field_cfpin', FieldPin);

Blockly.defineBlocksWithJsonArray([
  { type: 'cfpin_waypoint', message0: 'waypoint %1', args0: [{ type: 'field_cfpin', name: 'AT', x: 2, y: 3 }], previousStatement: null, nextStatement: null, colour: 0 },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Click the pin to step it along the grid; the saved JSON holds the object.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'cfpin_waypoint', x: 30, y: 30 }, workspace);
  const json = stage.code('Saved block', stage.preview ? 240 : 300);
  const update = () => (json.textContent = JSON.stringify(Blockly.serialization.blocks.save(block)?.fields, null, 1));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(900, (i) => block.getField('AT')!.setValue({ x: (i * 3) % 12, y: (i * 2) % 11 }));
  return stage.dispose;
}
