// A made-up Pseudo language with tab indents, block comments, header and footer
import * as Blockly from 'blockly';
import { Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const pseudo = new Blockly.CodeGenerator('Pseudo');
pseudo.INDENT = '\t'; // our own instance, so this affects nothing else
pseudo.addReservedWords('begin,end');

// init runs first and finish last: a place for headers, footers and shared state.
pseudo.init = function (workspace) {
  Blockly.CodeGenerator.prototype.init.call(this, workspace);
  this.definitions_['started'] = `-- generated from ${workspace.getTopBlocks().length} top block(s)`;
};
pseudo.finish = function (code) {
  const header = Object.values(this.definitions_ ?? {}).join('\n');
  return `${header}\nBEGIN PROGRAM\n${code}END PROGRAM\n`;
};
// scrub_ runs on each block's code: add its comment above it and chain the next block.
pseudo.scrub_ = (block, code, thisOnly) => {
  const comment = block.getCommentText();
  const head = comment ? `-- ${comment.split('\n').join('\n-- ')}\n` : '';
  const next = block.nextConnection?.targetBlock();
  return head + code + (next && !thisOnly ? pseudo.blockToCode(next) : '');
};

pseudo.forBlock['text'] = (b) => [`"${b.getFieldValue('TEXT')}"`, Order.ATOMIC];
pseudo.forBlock['math_number'] = (b) => [String(b.getFieldValue('NUM')), Order.ATOMIC];
pseudo.forBlock['text_print'] = (b, g) => `SHOW ${g.valueToCode(b, 'TEXT', Order.NONE) || '""'}\n`;
pseudo.forBlock['controls_repeat_ext'] = (b, g) => `REPEAT ${g.valueToCode(b, 'TIMES', Order.NONE) || '0'} TIMES\n${g.statementToCode(b, 'DO')}END REPEAT\n`;

const say = (t: string, comment?: string) => ({ type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: t } } } }, ...(comment ? { icons: { comment: { text: comment, pinned: false, height: 80, width: 160 } } } : {}) });
const state = {
  blocks: { languageVersion: 0, blocks: [{ ...say('Good morning', 'Greets the household'), x: 24, y: 24, next: { block: { type: 'controls_repeat_ext', inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 3 } } }, DO: { block: say('Water the plants', 'Once a day is enough\nSkip when raining') } } } } }] },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 440, hint: 'Right-click a block and add a comment: it appears in the Pseudo output.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.8 : 1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('Pseudo', stage.preview ? 240 : 300);
  const update = () => (code.textContent = pseudo.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1400, (i) => workspace.getAllBlocks().find((b) => b.type === 'math_number')!.setFieldValue(String(2 + (i % 4)), 'NUM'));
  return stage.dispose;
}
