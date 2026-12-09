// An extension that runs per block and a mixin that adds methods to it
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A mixin adds properties and methods to every block that lists it.
Blockly.Extensions.registerMixin('bdem_greeter_mixin', {
  greeting(this: Blockly.Block): string {
    const who = this.getFieldValue('WHO');
    return this.getFieldValue('STYLE') === 'LOUD' ? `HELLO, ${who.toUpperCase()}!` : `Hello, ${who}.`;
  },
});

// An extension is a function run on each new block; `this` is that block.
Blockly.Extensions.register('bdem_tooltip_extension', function (this: Blockly.Block) {
  this.setTooltip(() => `Greets ${this.getFieldValue('WHO')} in ${this.getFieldValue('STYLE').toLowerCase()} style.`);
});

Blockly.defineBlocksWithJsonArray([
  {
    type: 'bdem_greet',
    message0: 'greet %1 in %2 style',
    args0: [
      { type: 'field_input', name: 'WHO', text: 'Ada' },
      { type: 'field_dropdown', name: 'STYLE', options: [['quiet', 'QUIET'], ['loud', 'LOUD']] },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 290,
    extensions: ['bdem_greeter_mixin', 'bdem_tooltip_extension'],
  },
]);

javascriptGenerator.forBlock['bdem_greet'] = (block) =>
  // The generator uses the method the mixin added to the block.
  `console.log(${JSON.stringify((block as Blockly.Block & { greeting(): string }).greeting())});\n`;

const state = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'bdem_greet',
        x: 24,
        y: 24,
        fields: { WHO: 'Ada', STYLE: 'QUIET' },
        next: { block: { type: 'bdem_greet', fields: { WHO: 'Grace', STYLE: 'LOUD' } } },
      },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a block: its tooltip comes from the extension. The code comes from the mixin.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 320);
  const tip = stage.code('Tooltip of the first block', stage.preview ? 240 : 320);
  const update = () => {
    code.textContent = javascriptGenerator.workspaceToCode(workspace);
    tip.textContent = String(Blockly.Tooltip.getTooltipOfObject(workspace.getTopBlocks(true)[0]!));
  };
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1500, (i) => {
    const b = workspace.getTopBlocks(true)[0]!;
    b.setFieldValue(['Ada', 'Alan', 'Edsger'][i % 3]!, 'WHO');
    b.setFieldValue(i % 2 ? 'LOUD' : 'QUIET', 'STYLE');
  });
  return stage.dispose;
}
