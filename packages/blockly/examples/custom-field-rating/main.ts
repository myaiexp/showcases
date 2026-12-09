// A star-rating field built from a constructor, a view and a click handler
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

class FieldRating extends Blockly.Field<number> {
  constructor(value?: number, validator?: Blockly.FieldValidator<number>) {
    super(value ?? 3, validator);
    this.SERIALIZABLE = true; // editable fields must be saved
  }
  // JSON blocks build the field through the registry, which calls fromJson.
  static override fromJson(options: Blockly.FieldConfig & { value?: number }) {
    return new FieldRating(options.value);
  }
  // Class validator: runs on every value, including the constructor's.
  protected override doClassValidation_(newValue?: unknown): number | null {
    const n = Math.round(Number(newValue));
    return Number.isFinite(n) && n >= 1 && n <= 5 ? n : null;
  }
  // The text shown on the block (the default render_ displays this).
  protected override getDisplayText_(): string {
    return '★'.repeat(this.getValue() ?? 0) + '☆'.repeat(5 - (this.getValue() ?? 0));
  }
  // Called when the field is clicked: a tiny editor that steps to the next rating.
  protected override showEditor_(): void {
    this.setValue((this.getValue() ?? 0) % 5 + 1);
  }
}
Blockly.fieldRegistry.register('field_cfrating_stars', FieldRating);

Blockly.defineBlocksWithJsonArray([
  {
    type: 'cfrating_review',
    message0: 'review %1 rated %2',
    args0: [{ type: 'field_input', name: 'FILM', text: 'Metropolis' }, { type: 'field_cfrating_stars', name: 'STARS', value: 4 }],
    previousStatement: null,
    nextStatement: null,
    colour: 40,
  },
]);
javascriptGenerator.forBlock['cfrating_review'] = (b, g) => `review(${g.quote_(b.getFieldValue('FILM'))}, ${b.getFieldValue('STARS')});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Click the stars to raise the rating by one.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'cfrating_review', x: 30, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(900, (i) => block.setFieldValue(String((i % 5) + 1), 'STARS'));
  return stage.dispose;
}
