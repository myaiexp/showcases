// Your First Custom Block: define add_text, generate its code, run the program
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import Interpreter from 'js-interpreter';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// 1. The block definition in JSON: a String value input, stackable above and below.
const addText = {
  type: 'getting_started_add_text',
  message0: 'Add text %1',
  args0: [{ type: 'input_value', name: 'TEXT', check: 'String' }],
  previousStatement: null,
  nextStatement: null,
  colour: 160,
  tooltip: 'Adds a line of text to the output.',
  helpUrl: '',
};
// 2. Turn the JSON into a definition and register it (module level: block types are page-wide).
Blockly.common.defineBlocks(Blockly.common.createBlockDefinitionsFromJsonArray([addText]));

// 3. Its block-code generator. provideFunction_ adds a helper function to the program once,
//    however many add_text blocks there are, and returns the name it was given.
javascriptGenerator.forBlock['getting_started_add_text'] = (block, generator) => {
  const text = generator.valueToCode(block, 'TEXT', Order.NONE) || "''";
  const fn = generator.provideFunction_(
    'addText',
    `function ${generator.FUNCTION_NAME_PLACEHOLDER_}(text) {
  // Add text to the output area.
  output(text);
}`,
  );
  return `${fn}(${text});\n`;
};

const toolbox: Blockly.utils.toolbox.ToolboxDefinition = {
  kind: 'flyoutToolbox',
  contents: [
    { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 3 } } } } },
    { kind: 'block', type: 'text' },
    { kind: 'block', type: 'getting_started_add_text', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'abc' } } } } },
  ],
};

const start = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'getting_started_add_text',
        x: 20,
        y: 20,
        inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'Hello, World!' } } } },
        next: {
          block: {
            type: 'controls_repeat_ext',
            inputs: {
              TIMES: { shadow: { type: 'math_number', fields: { NUM: 3 } } },
              DO: { block: { type: 'getting_started_add_text', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'Blockly!' } } } } } },
            },
          },
        },
      },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 460, hint: 'Change the text or the loop count: the code and its output follow.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: stage.preview ? undefined : toolbox }));
  Blockly.serialization.workspaces.load(start, workspace);
  const codeBox = stage.code('Generated JavaScript', stage.preview ? 300 : 360);
  const outputBox = stage.code('Output');

  // 4. Run: show the code, then execute it. The codelab uses eval; the docs recommend a
  //    sandbox, so the program runs in JS-Interpreter with output() as its only way out.
  function runCode() {
    const code = javascriptGenerator.workspaceToCode(workspace);
    codeBox.textContent = code;
    outputBox.textContent = '';
    const interpreter = new Interpreter(code, (it, globalObject) => {
      it.setProperty(globalObject, 'output', it.createNativeFunction((text: string) => {
        outputBox.textContent += `${text}\n`;
      }));
    });
    interpreter.REGEXP_MODE = 1;
    interpreter.run();
  }
  // The codelab reruns the program whenever a change event finishes (not mid-drag).
  workspace.addChangeListener((e) => {
    if (e.isUiEvent || e.type === Blockly.Events.FINISHED_LOADING || workspace.isDragging()) return;
    runCode();
  });
  runCode();

  if (stage.preview) {
    // Cards edit the loop count and the text, as a reader would.
    const words = ['Blockly!', 'blocks', 'code', 'Hello'];
    stage.every(1800, (i) => {
      const repeat = workspace.getTopBlocks(true)[0]?.getNextBlock();
      repeat?.getInputTargetBlock('TIMES')?.setFieldValue(1 + (i % 4), 'NUM');
      repeat?.getInputTargetBlock('DO')?.getInputTargetBlock('TEXT')?.setFieldValue(words[i % words.length], 'TEXT');
    });
  }

  return stage.dispose;
}
