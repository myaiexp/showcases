// oneBasedIndex changes how list blocks index in code
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Toggle the option: the generated index changes." });
  const state = {
    blocks: {
      languageVersion: 0,
      blocks: [
        {
          type: 'variables_set', x: 20, y: 30, fields: { VAR: { id: 'v' } },
          inputs: {
            VALUE: { block: { type: 'lists_getIndex', extraState: '<mutation statement="false" at="true"></mutation>', fields: { MODE: 'GET', WHERE: 'FROM_START' },
              inputs: { VALUE: { block: { type: 'lists_create_with', extraState: { itemCount: 3 }, inputs: { ADD0: { block: { type: 'text', fields: { TEXT: 'red' } } }, ADD1: { block: { type: 'text', fields: { TEXT: 'green' } } }, ADD2: { block: { type: 'text', fields: { TEXT: 'blue' } } } } } },
                AT: { block: { type: 'math_number', fields: { NUM: 1 } } } } } },
          },
        },
      ],
    },
    variables: [{ name: 'first', id: 'v' }],
  };
  const code = stage.code('JavaScript', 300);
  let workspace = build(true);
  function build(oneBasedIndex: boolean) {
    const ws = stage.own(Blockly.inject(stage.root, { ...stage.options, oneBasedIndex, toolbox: { kind: 'flyoutToolbox', contents: [{ kind: 'block', type: 'lists_getIndex' }] } }));
    Blockly.serialization.workspaces.load(state, ws);
    code.textContent = javascriptGenerator.workspaceToCode(ws);
    stage.say(`oneBasedIndex: ${oneBasedIndex}`);
    return ws;
  }
  const choose = (on: boolean) => {
    stage.drop(workspace);
    workspace = build(on);
  };
  stage.toggle('oneBasedIndex', { checked: true, onChange: choose });
  stage.demo(2000, () => choose(!workspace.options.oneBasedIndex));

  return stage.dispose;
}
