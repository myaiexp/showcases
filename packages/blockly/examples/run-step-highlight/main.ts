// Running code step by step while each executing block is highlighted
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import Interpreter from 'js-interpreter';

Blockly.defineBlocksWithJsonArray([
  { type: 'rsh_sprinkle', message0: 'sprinkle zone %1 for %2 min', args0: [{ type: 'field_number', name: 'ZONE', value: 1, min: 1, max: 4, precision: 1 }, { type: 'field_number', name: 'MIN', value: 5, min: 1 }], previousStatement: null, nextStatement: null, colour: 120 },
]);
javascriptGenerator.forBlock['rsh_sprinkle'] = (b) => `log('zone ${b.getFieldValue('ZONE')}: ${b.getFieldValue('MIN')} min');\n`;

const sprinkle = (zone: number, min: number) => ({ type: 'rsh_sprinkle', fields: { ZONE: zone, MIN: min } });
const state = { blocks: { languageVersion: 0, blocks: [{ type: 'controls_repeat_ext', x: 24, y: 24, inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 2 } } }, DO: { block: { ...sprinkle(1, 5), next: { block: { ...sprinkle(2, 3), next: { block: sprinkle(3, 8) } } } } } } }] } };

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'Run, then drag the speed slider: the block being executed is highlighted.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.8 : 1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const out = stage.code('Log', stage.preview ? 240 : 300);
  const code = stage.code('JavaScript with highlight calls', stage.preview ? 240 : 300);

  // STATEMENT_PREFIX is a setting of the shared generator: set it around one call only.
  function runnable(): string {
    javascriptGenerator.STATEMENT_PREFIX = 'highlightBlock(%1);\n';
    try {
      return javascriptGenerator.workspaceToCode(workspace);
    } finally {
      javascriptGenerator.STATEMENT_PREFIX = null;
    }
  }
  let interpreter: Interpreter | null = null;
  let delay = stage.preview ? 450 : 600;
  let paused = false;
  let stopLoop: (() => void) | null = null;
  function start() {
    out.textContent = '';
    const source = runnable();
    code.textContent = source;
    interpreter = new Interpreter(source, (it, globalObject) => {
      it.setProperty(globalObject, 'log', it.createNativeFunction((t: string) => (out.textContent += `${t}\n`)));
      it.setProperty(globalObject, 'highlightBlock', it.createNativeFunction((id: string) => {
        workspace.highlightBlock(id);
        paused = true; // stop stepping until the next tick
      }));
    });
    interpreter.REGEXP_MODE = 1;
    const tick = () => {
      paused = false;
      let more = true;
      while (more && !paused) more = interpreter!.step();
      if (more) stopLoop = stage.after(delay, tick);
      else {
        workspace.highlightBlock(null);
        interpreter = null;
        if (stage.preview) stage.after(1200, start);
      }
    };
    tick();
  }
  stage.button('Run', { onClick: () => { stopLoop?.(); start(); } });
  stage.slider('Pause (ms)', { min: 100, max: 1500, step: 50, value: delay, onInput: (v) => (delay = v) });
  start();
  return stage.dispose;
}
