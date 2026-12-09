// A rule block with else-if and else mutator items, and the code it generates
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  { type: 'mbr_container', message0: 'when', nextStatement: null, colour: 210, enableContextMenu: false },
  { type: 'mbr_elif', message0: 'else when', previousStatement: null, nextStatement: null, colour: 210, enableContextMenu: false },
  { type: 'mbr_else', message0: 'otherwise', previousStatement: null, colour: 210, enableContextMenu: false },
  { type: 'mbr_rule', message0: 'when %1 do %2', args0: [{ type: 'input_value', name: 'IF0', check: 'Boolean' }, { type: 'input_statement', name: 'DO0' }], previousStatement: null, nextStatement: null, colour: 210, mutator: 'mbr_mutator' },
  { type: 'mbr_light_is', message0: 'light is %1', args0: [{ type: 'field_dropdown', name: 'C', options: [['red', 'red'], ['amber', 'amber'], ['green', 'green']] }], output: 'Boolean', colour: 160 },
  { type: 'mbr_say', message0: 'say %1', args0: [{ type: 'field_input', name: 'T', text: 'go' }], previousStatement: null, nextStatement: null, colour: 20 },
]);

const MIXIN = {
  elifs_: 0,
  hasElse_: false,
  saveExtraState(this: any) {
    return this.elifs_ || this.hasElse_ ? { elseIfCount: this.elifs_, hasElse: this.hasElse_ } : null; // null: default shape
  },
  loadExtraState(this: any, s: { elseIfCount?: number; hasElse?: boolean }) {
    this.elifs_ = s.elseIfCount ?? 0;
    this.hasElse_ = !!s.hasElse;
    this.updateShape_();
  },
  decompose(this: any, ws: Blockly.WorkspaceSvg) {
    const top = ws.newBlock('mbr_container');
    top.initSvg();
    let conn = top.nextConnection!;
    const add = (type: string) => {
      const b = ws.newBlock(type);
      b.initSvg();
      conn.connect(b.previousConnection!);
      conn = b.nextConnection ?? conn;
    };
    for (let i = 0; i < this.elifs_; i++) add('mbr_elif');
    if (this.hasElse_) add('mbr_else');
    return top;
  },
  // Pair each sub-block with the connections of the input it stands for.
  saveConnections(this: any, top: any) {
    let item = top.nextConnection.targetBlock();
    let i = 1;
    while (item) {
      if (item.type === 'mbr_elif') {
        item.valueConn_ = this.getInput(`IF${i}`)?.connection.targetConnection;
        item.statementConn_ = this.getInput(`DO${i}`)?.connection.targetConnection;
        i++;
      } else item.statementConn_ = this.getInput('ELSE')?.connection.targetConnection;
      item = item.nextConnection?.targetBlock();
    }
  },
  compose(this: any, top: any) {
    const kept: { v?: Blockly.Connection | null; s?: Blockly.Connection | null; type: string }[] = [];
    let item = top.nextConnection.targetBlock();
    while (item && !item.isInsertionMarker()) {
      kept.push({ type: item.type, v: item.valueConn_, s: item.statementConn_ });
      item = item.nextConnection?.targetBlock();
    }
    for (const c of this.inputList.flatMap((i: any) => (i.connection?.targetConnection ? [i.connection.targetConnection] : []))) {
      if (!kept.some((k) => k.v === c || k.s === c) && c !== this.getInput('IF0').connection.targetConnection && c !== this.getInput('DO0').connection.targetConnection) c.disconnect();
    }
    this.elifs_ = kept.filter((k) => k.type === 'mbr_elif').length;
    this.hasElse_ = kept.some((k) => k.type === 'mbr_else');
    this.updateShape_();
    let i = 1;
    for (const k of kept) {
      if (k.type === 'mbr_elif') {
        k.v?.reconnect(this, `IF${i}`);
        k.s?.reconnect(this, `DO${i}`);
        i++;
      } else k.s?.reconnect(this, 'ELSE');
    }
  },
  updateShape_(this: any) {
    if (this.getInput('ELSE')) this.removeInput('ELSE');
    for (let i = 1; this.getInput(`IF${i}`); i++) {
      this.removeInput(`IF${i}`);
      this.removeInput(`DO${i}`);
    }
    for (let i = 1; i <= this.elifs_; i++) {
      this.appendValueInput(`IF${i}`).setCheck('Boolean').appendField('else when');
      this.appendStatementInput(`DO${i}`).appendField('do');
    }
    if (this.hasElse_) this.appendStatementInput('ELSE').appendField('otherwise');
  },
};
Blockly.Extensions.registerMutator('mbr_mutator', MIXIN, undefined, ['mbr_elif', 'mbr_else']);

javascriptGenerator.forBlock['mbr_light_is'] = (b) => [`light === '${b.getFieldValue('C')}'`, Order.EQUALITY];
javascriptGenerator.forBlock['mbr_say'] = (b, g) => `say(${g.quote_(b.getFieldValue('T'))});\n`;
javascriptGenerator.forBlock['mbr_rule'] = (b: any, g) => {
  let code = '';
  for (let i = 0; i <= b.elifs_; i++) {
    code += `${i ? ' else ' : ''}if (${g.valueToCode(b, `IF${i}`, Order.NONE) || 'false'}) {\n${g.statementToCode(b, `DO${i}`)}}`;
  }
  if (b.hasElse_) code += ` else {\n${g.statementToCode(b, 'ELSE')}}`;
  return code + '\n';
};

const cond = (c: string) => ({ block: { type: 'mbr_light_is', fields: { C: c } } });
const say = (t: string) => ({ block: { type: 'mbr_say', fields: { T: t } } });
const state = {
  blocks: { languageVersion: 0, blocks: [{ type: 'mbr_rule', x: 24, y: 24, extraState: { elseIfCount: 1, hasElse: true }, inputs: { IF0: cond('red'), DO0: say('stop'), IF1: cond('amber'), DO1: say('slow down'), ELSE: say('go') } }] },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 460, hint: 'Open the gear and drag "else when" and "otherwise" in and out of the stack.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.7 : 0.95 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const rule = workspace.getTopBlocks()[0]! as Blockly.BlockSvg;
  const code = stage.code('JavaScript', stage.preview ? 230 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const icon = rule.getIcon(Blockly.icons.IconType.MUTATOR) as Blockly.icons.MutatorIcon;
  stage.demo(2400, (i) => void icon.setBubbleVisible(i % 2 === 0));
  return stage.dispose;
}
