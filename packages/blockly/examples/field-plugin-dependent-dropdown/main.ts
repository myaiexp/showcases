// A child dropdown whose options follow the value of its parent dropdown
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import '@blockly/field-dependent-dropdown'; // registers 'field_dependent_dropdown'

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fpdep_adopt',
    message0: 'adopt a %1 : %2',
    args0: [
      { type: 'field_dropdown', name: 'CATEGORY', options: [['mammal', 'mammal'], ['bird', 'bird'], ['cryptid', 'cryptid']] },
      {
        type: 'field_dependent_dropdown',
        name: 'ANIMAL',
        parentName: 'CATEGORY',
        optionMapping: { mammal: [['dog', 'dog'], ['cat', 'cat'], ['hamster', 'hamster']], bird: [['parakeet', 'parakeet'], ['canary', 'canary']] },
        // Used when the parent's value is not a key of optionMapping.
        defaultOptions: [['none available', 'none']],
      },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 30,
  },
]);
javascriptGenerator.forBlock['fpdep_adopt'] = (b) => `adopt('${b.getFieldValue('CATEGORY')}', '${b.getFieldValue('ANIMAL')}');\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Change the category and open the second dropdown.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fpdep_adopt', x: 24, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const picks: [string, string][] = [['mammal', 'cat'], ['bird', 'canary'], ['cryptid', 'none'], ['mammal', 'hamster'], ['bird', 'parakeet']];
  stage.demo(1300, (i) => {
    const [c, a] = picks[i % picks.length]!;
    block.setFieldValue(c, 'CATEGORY'); // the child's options are replaced by this change
    block.setFieldValue(a, 'ANIMAL');
  });
  return stage.dispose;
}
