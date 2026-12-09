// A block saved both as JSON extraState and as an XML mutation element
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const MIXIN = {
  rows_: 2,
  // The JSON pair (preferred) ...
  saveExtraState(this: any) {
    return { rows: this.rows_ };
  },
  loadExtraState(this: any, s: { rows: number }) {
    this.rows_ = s.rows;
    this.updateShape_();
  },
  // ... and the XML pair for code bases that still use Blockly.Xml.
  mutationToDom(this: any) {
    const el = Blockly.utils.xml.createElement('mutation');
    el.setAttribute('rows', String(this.rows_));
    return el;
  },
  domToMutation(this: any, el: Element) {
    this.rows_ = parseInt(el.getAttribute('rows') ?? '0', 10);
    this.updateShape_();
  },
  updateShape_(this: any) {
    for (let i = 0; i < this.rows_; i++) if (!this.getInput(`R${i}`)) this.appendDummyInput(`R${i}`).appendField(`seat row ${i + 1}`).appendField(new Blockly.FieldNumber(10, 1), `N${i}`);
    for (let i = this.rows_; this.getInput(`R${i}`); i++) this.removeInput(`R${i}`);
  },
};
Blockly.Extensions.registerMutator('mxh_mutator', MIXIN);
Blockly.defineBlocksWithJsonArray([{ type: 'mxh_hall', message0: 'concert hall', mutator: 'mxh_mutator', colour: 270 }]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'The same block saved two ways: JSON extraState and an XML mutation element.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  const block = Blockly.serialization.blocks.append({ type: 'mxh_hall', x: 24, y: 24, extraState: { rows: 2 } }, workspace) as any;
  const json = stage.code('JSON', stage.preview ? 240 : 300);
  const xml = stage.code('XML', stage.preview ? 240 : 300);
  const update = () => {
    json.textContent = JSON.stringify(Blockly.serialization.blocks.save(block), null, 1);
    xml.textContent = Blockly.Xml.domToText(Blockly.Xml.blockToDom(block));
  };
  workspace.addChangeListener(() => update());
  update();
  stage.demo(1200, (i) => {
    block.rows_ = 1 + (i % 4);
    block.updateShape_();
    update();
  });
  return stage.dispose;
}
