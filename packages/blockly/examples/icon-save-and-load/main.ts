// A tally icon that saves and loads its count with the block
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

class TallyIcon extends Blockly.icons.Icon implements Blockly.ISerializable {
  count = 0;
  private label: SVGTextElement | null = null;
  override getType() {
    return new Blockly.icons.IconType<TallyIcon>('cis_tally');
  }
  override initView(pointerdownListener: (e: PointerEvent) => void) {
    if (this.svgRoot) return;
    super.initView(pointerdownListener);
    Blockly.utils.dom.createSvgElement(Blockly.utils.Svg.CIRCLE, { cx: 9, cy: 9, r: 9, fill: '#26a69a' }, this.svgRoot);
    this.label = Blockly.utils.dom.createSvgElement(Blockly.utils.Svg.TEXT, { x: 9, y: 13, 'text-anchor': 'middle', fill: '#fff', 'font-size': '11' }, this.svgRoot);
    this.label.textContent = String(this.count);
  }
  override getSize() {
    return new Blockly.utils.Size(20, 20);
  }
  override onClick() {
    this.bump();
  }
  bump() {
    this.setCount(this.count + 1);
  }
  setCount(n: number) {
    this.count = n;
    if (this.label) this.label.textContent = String(n);
  }
  // The returned JSON lands in block.icons['cis_tally'].
  saveState() {
    return this.count;
  }
  loadState(state: number) {
    this.setCount(state);
  }
}
Blockly.icons.registry.register(new Blockly.icons.IconType('cis_tally'), TallyIcon);

Blockly.defineBlocksWithJsonArray([
  { type: 'cis_counter', message0: 'visitors at the %1 door', args0: [{ type: 'field_dropdown', name: 'DOOR', options: [['front', 'FRONT'], ['side', 'SIDE']] }], colour: 180 },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click the circle to count. Reload copies the block through JSON to show the count survives.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  const block = Blockly.serialization.blocks.append({ type: 'cis_counter', x: 30, y: 30, icons: { cis_tally: 3 } }, workspace);
  const json = stage.code('Saved block', stage.preview ? 240 : 320);
  const show = () => (json.textContent = JSON.stringify(Blockly.serialization.blocks.save(workspace.getTopBlocks()[0]!), null, 1));
  workspace.addChangeListener(() => show());
  show();
  stage.button('Reload from JSON', {
    onClick: () => {
      const saved = Blockly.serialization.blocks.save(workspace.getTopBlocks()[0]!)!;
      workspace.clear();
      Blockly.serialization.blocks.append(saved, workspace);
      show();
    },
  });
  stage.demo(900, () => (workspace.getTopBlocks()[0]!.getIcon('cis_tally') as TallyIcon).bump());
  return stage.dispose;
}
