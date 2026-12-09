// One block definition, a different message order per locale
import * as Blockly from 'blockly';
import { toolbox as stdToolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Same block, same %1 %2 inputs: each language orders the words (and inputs) its own way.
const ORDER: Record<string, string> = {
  English: 'create list with item %1 repeated %2 times',
  Español: 'crear lista con el elemento %1 repetido %2 veces',
  '한국어': '%1을 %2번 넣어, 리스트 생성',
  'العربية': 'إنشئ قائمة مع العنصر  %1 %2 مرات',
};

Blockly.defineBlocksWithJsonArray([
  {
    type: 'aptr_repeat_item',
    message0: '%{BKY_APTR_REPEAT_TITLE}',
    args0: [
      { type: 'input_value', name: 'ITEM' },
      { type: 'input_value', name: 'NUM', check: 'Number' },
    ],
    output: 'Array',
    colour: 260,
  },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Pick a language and compare the block." });
  const state = { blocks: { languageVersion: 0, blocks: [{ type: 'aptr_repeat_item', x: 30, y: 50,
    inputs: { ITEM: { block: { type: 'text', fields: { TEXT: 'sensor' } } }, NUM: { shadow: { type: 'math_number', fields: { NUM: 3 } } } } }] } };
  const build = (name: string) => {
    Blockly.Msg['APTR_REPEAT_TITLE'] = ORDER[name]!;
    const ws = stage.own(Blockly.inject(stage.root, { ...stage.options, rtl: name === 'العربية' }));
    Blockly.serialization.workspaces.load(state, ws);
    stage.say(name);
    return ws;
  };
  let workspace = build('English');
  const choose = (name: string) => { stage.drop(workspace); workspace = build(name); };
  const names = Object.keys(ORDER);
  stage.select('Language', { options: names.map((n) => ({ label: n, value: n })), value: 'English', onChange: choose });
  stage.demo(1800, (i) => choose(names[(i + 1) % names.length]!));
  void stdToolbox;

  return stage.dispose;
}
