// message0 and colour use %{BKY_} tokens filled from a locale table
import * as Blockly from 'blockly';
import { toolbox as stdToolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const TABLES: Record<string, Record<string, string>> = {
  English: { APTR_SWITCH: 'turn %1 light %2', APTR_ROOM: 'kitchen', APTR_TOOLTIP: 'Switch a light on or off.', APTR_HUE: '45', APTR_CAT: 'Lights' },
  Español: { APTR_SWITCH: 'poner luz de %1 en %2', APTR_ROOM: 'cocina', APTR_TOOLTIP: 'Enciende o apaga una luz.', APTR_HUE: '300', APTR_CAT: 'Luces' },
  'العربية': { APTR_SWITCH: 'اضبط الضوء %2 في %1', APTR_ROOM: 'المطبخ', APTR_TOOLTIP: 'شغل أو أطفئ ضوءا.', APTR_HUE: '160', APTR_CAT: 'الأضواء' },
};
const load = (name: string) => Object.assign(Blockly.Msg, TABLES[name]);

Blockly.defineBlocksWithJsonArray([
  {
    type: 'aptr_light',
    message0: '%{BKY_APTR_SWITCH}',
    args0: [
      { type: 'field_input', name: 'ROOM', text: 'room' },
      { type: 'field_dropdown', name: 'STATE', options: [['on', 'ON'], ['off', 'OFF']] },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: '%{BKY_APTR_HUE}',
    tooltip: '%{BKY_APTR_TOOLTIP}',
  },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Pick a language." });
  const build = (name: string, state?: object) => {
    load(name);
    const toolbox = { kind: 'categoryToolbox', contents: [{ kind: 'category', name: '%{BKY_APTR_CAT}', colour: '%{BKY_APTR_HUE}', contents: [{ kind: 'block', type: 'aptr_light' }] }] };
    const ws = stage.own(Blockly.inject(stage.root, { ...stage.options, rtl: name === 'العربية', toolbox: toolbox as Blockly.utils.toolbox.ToolboxInfo }));
    Blockly.serialization.workspaces.load(state ?? { blocks: { languageVersion: 0, blocks: [
      { type: 'aptr_light', x: 40, y: 40, fields: { ROOM: Blockly.Msg['APTR_ROOM']!, STATE: 'ON' } },
      { type: 'aptr_light', x: 40, y: 110, fields: { ROOM: 'hall', STATE: 'OFF' } }] } }, ws);
    stage.say(name);
    return ws;
  };
  let workspace = build('English');
  const choose = (name: string) => {
    const state = Blockly.serialization.workspaces.save(workspace);
    stage.drop(workspace);
    workspace = build(name, state);
  };
  const names = Object.keys(TABLES);
  stage.select('Language', { options: names.map((n) => ({ label: n, value: n })), value: 'English', onChange: choose });
  stage.demo(2000, (i) => choose(names[(i + 1) % names.length]!));
  void stdToolbox;

  return stage.dispose;
}
