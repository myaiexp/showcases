// A wait block run through an async interpreter function that pauses it
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import Interpreter from 'js-interpreter';

Blockly.defineBlocksWithJsonArray([
  { type: 'rwt_wait', message0: 'wait %1 seconds', args0: [{ type: 'field_number', name: 'S', value: 1, min: 0, max: 5 }], previousStatement: null, nextStatement: null, colour: 60 },
]);
javascriptGenerator.forBlock['rwt_wait'] = (b) => `waitSeconds(${b.getFieldValue('S')});\n`;

const print = (t: string) => ({ type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: t } } } } });
const state = { blocks: { languageVersion: 0, blocks: [{ ...print('Kettle on'), x: 24, y: 24, next: { block: { type: 'rwt_wait', fields: { S: 1 }, next: { block: { ...print('Tea is ready'), next: { block: { type: 'rwt_wait', fields: { S: 2 }, next: { block: print('Cup is cold') } } } } } } } }] } };

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 400, hint: 'Run: each wait suspends the program without blocking the page.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.8 : 1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const out = stage.code('Output (with elapsed time)', stage.preview ? 240 : 300);
  code.textContent = javascriptGenerator.workspaceToCode(workspace);
  workspace.addChangeListener((e) => !e.isUiEvent && (code.textContent = javascriptGenerator.workspaceToCode(workspace)));

  let session = 0;
  function run() {
    const mine = ++session; // a new run orphans the previous one
    const started = performance.now();
    out.textContent = '';
    const interpreter = new Interpreter(javascriptGenerator.workspaceToCode(workspace), (it, globalObject) => {
      it.setProperty(globalObject, 'alert', it.createNativeFunction((t: string) => (out.textContent += `${((performance.now() - started) / 1000).toFixed(1)}s  ${t}\n`)));
      // An async function receives a callback as its last argument: the program resumes when it is called.
      it.setProperty(globalObject, 'waitSeconds', it.createAsyncFunction((seconds: number, callback: (v?: unknown) => void) => {
        stage.after(seconds * 1000, () => mine === session && callback());
      }));
    });
    interpreter.REGEXP_MODE = 1;
    const go = () => {
      if (mine === session && interpreter.run()) stage.after(100, go); // run() returns true while blocked
    };
    go();
  }
  stage.button('Run', { onClick: run });
  run();
  if (stage.preview) stage.every(5200, run);
  return stage.dispose;
}
