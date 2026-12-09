// Validators that modify, reject or merely observe a new field value
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fdvr_signup',
    message0: 'username %1 (no digits) %2 password %3 (no b) %4 note %5 (logged)',
    args0: [
      { type: 'field_input', name: 'USER', text: 'ada' },
      { type: 'input_dummy' },
      { type: 'field_input', name: 'PASS', text: 'secret' },
      { type: 'input_dummy' },
      { type: 'field_input', name: 'NOTE', text: 'hello' },
    ],
    colour: 60,
    extensions: ['fdvr_validators'],
  },
]);
let log: (line: string) => void = () => {};
Blockly.Extensions.register('fdvr_validators', function (this: Blockly.Block) {
  // 1. Modified return value: the returned string becomes the new value.
  this.getField('USER')!.setValidator((v: string) => v.replace(/[0-9]/g, ''));
  // 2. Null: the value is invalid and the field keeps its old one.
  this.getField('PASS')!.setValidator((v: string) => (v.includes('b') ? null : v));
  // 3. Undefined: accept as is, and use the call as a change listener.
  this.getField('NOTE')!.setValidator((v: string) => void log(`note changed to "${v}"`));
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Try "ada42" in the username and "bubble" in the password.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fdvr_signup', x: 24, y: 30 }, workspace);
  const out = stage.code('What each validator did', stage.preview ? 230 : 300);
  const lines: string[] = [];
  log = (line) => {
    lines.unshift(line);
    out.textContent = lines.slice(0, 8).join('\n');
  };
  stage.onDispose(() => (log = () => {}));
  const tries: [string, string][] = [['USER', 'ada42'], ['PASS', 'bubble'], ['PASS', 'rubric'], ['NOTE', 'meet at 6'], ['USER', 'g7r8ace']];
  stage.demo(1300, (i) => {
    const [field, v] = tries[i % tries.length]!;
    block.setFieldValue(v, field);
    if (field !== 'NOTE') log(`${field}: tried "${v}", kept "${block.getFieldValue(field)}"`);
  });
  return stage.dispose;
}
