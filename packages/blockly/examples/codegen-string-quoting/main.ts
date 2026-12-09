// The same awkward text quoted by the five built-in language generators
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import { dartGenerator } from 'blockly/dart';
import { luaGenerator } from 'blockly/lua';
import { phpGenerator } from 'blockly/php';
import { pythonGenerator } from 'blockly/python';

const GENERATORS = { JavaScript: javascriptGenerator, Python: pythonGenerator, Lua: luaGenerator, Dart: dartGenerator, PHP: phpGenerator };

Blockly.defineBlocksWithJsonArray([{ type: 'cgq_say', message0: 'say %1', args0: [{ type: 'field_input', name: 'LINE', text: "It's \"quoted\" \\ done" }], previousStatement: null, nextStatement: null, colour: 330 }]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Edit the text: each language escapes it differently.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  const block = Blockly.serialization.blocks.append({ type: 'cgq_say', x: 24, y: 30 }, workspace);
  const out = stage.code('quote_() and multiline_quote_()', stage.preview ? 260 : 380);
  const update = () => {
    const text = String(block.getFieldValue('LINE'));
    out.textContent = Object.entries(GENERATORS).map(([name, g]) => `${name.padEnd(10)} ${g.quote_(text)}\n${''.padEnd(10)} ${g.multiline_quote_(text + '\nline 2')}`).join('\n');
  };
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const lines = ["It's \"quoted\" \\ done", 'tab\there', "O'Neil's \"best\"", 'C:\\temp\\new'];
  stage.demo(1500, (i) => block.setFieldValue(lines[i % lines.length]!, 'LINE'));
  return stage.dispose;
}
