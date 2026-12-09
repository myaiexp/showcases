// Text input fields with spellcheck on and off and a handle-cleaning validator
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fdtxt_profile',
    message0: 'profile name %1 handle %2',
    args0: [
      { type: 'field_input', name: 'NAME', text: 'Ada Lovelace', spellcheck: true },
      { type: 'field_input', name: 'HANDLE', text: 'ada', spellcheck: false },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 100,
    extensions: ['fdtxt_handle_cleaner'],
  },
]);
Blockly.Extensions.register('fdtxt_handle_cleaner', function (this: Blockly.Block) {
  // Handles may not hold spaces or capitals; the returned string replaces the typed one.
  this.getField('HANDLE')!.setValidator((v: string) => v.replace(/\s+/g, '').toLowerCase());
});
// quote_ escapes the string for the target language.
javascriptGenerator.forBlock['fdtxt_profile'] = (b, gen) =>
  `createProfile(${gen.quote_(b.getFieldValue('NAME'))}, ${gen.quote_(b.getFieldValue('HANDLE'))});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Type "Grace Hopper" into the handle: spaces and capitals disappear.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fdtxt_profile', x: 24, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const people = ['Grace Hopper', "Dennis O'Ritchie", 'Margaret Hamilton', 'Alan Turing'];
  stage.demo(1400, (i) => {
    const n = people[i % people.length]!;
    block.setFieldValue(n, 'NAME');
    block.setFieldValue(n, 'HANDLE');
  });
  return stage.dispose;
}
