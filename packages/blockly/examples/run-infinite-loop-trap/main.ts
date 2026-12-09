// A never-ending loop stopped by the generator trap and a step budget
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import Interpreter from 'js-interpreter';

const state = {
  variables: [{ name: 'temperature', id: 'ilt-t' }],
  blocks: {
    languageVersion: 0,
    blocks: [
      { type: 'variables_set', x: 24, y: 24, fields: { VAR: { id: 'ilt-t' } }, inputs: { VALUE: { shadow: { type: 'math_number', fields: { NUM: 20 } } } }, next: { block: { type: 'controls_whileUntil', fields: { MODE: 'WHILE' }, inputs: { BOOL: { block: { type: 'logic_compare', fields: { OP: 'GT' }, inputs: { A: { block: { type: 'variables_get', fields: { VAR: { id: 'ilt-t' } } } }, B: { shadow: { type: 'math_number', fields: { NUM: 0 } } } } } }, DO: { block: { type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'still warm' } } } } } } } } } },
    ],
  },
};

const LIMIT = 6; // loop iterations allowed

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'The loop never changes the temperature. Run it: the trap ends it after a few turns.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.8 : 1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript with the trap', stage.preview ? 250 : 320);
  const out = stage.code('Result', stage.preview ? 250 : 320);

  // INFINITE_LOOP_TRAP is a setting on the shared generator, so set it and restore it at once.
  function trapped(): string {
    javascriptGenerator.INFINITE_LOOP_TRAP = 'checkLoop(%1);\n';
    try {
      return javascriptGenerator.workspaceToCode(workspace);
    } finally {
      javascriptGenerator.INFINITE_LOOP_TRAP = null;
    }
  }
  function run() {
    const source = trapped();
    code.textContent = source;
    let loops = 0;
    let result = '';
    const interpreter = new Interpreter(source, (it, globalObject) => {
      it.setProperty(globalObject, 'alert', it.createNativeFunction((t: string) => (result += `${t}\n`)));
      it.setProperty(globalObject, 'checkLoop', it.createNativeFunction(() => {
        if (++loops > LIMIT) throw new Error(`loop stopped after ${LIMIT} turns`);
      }));
    });
    interpreter.REGEXP_MODE = 1;
    try {
      while (interpreter.step());
    } catch (err) {
      result += `\n! ${(err as Error).message}`;
    }
    out.textContent = result;
  }
  stage.button('Run', { onClick: run });
  run();
  if (stage.preview) stage.every(2500, run);
  return stage.dispose;
}
