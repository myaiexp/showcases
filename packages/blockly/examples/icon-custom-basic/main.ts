// A priority-flag icon subclassing Icon, with click handling and a weight
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const LEVELS = ['#9e9e9e', '#4caf50', '#ffb300', '#e53935'];

class PriorityIcon extends Blockly.icons.Icon {
  level = 1;
  private flag: SVGPathElement | null = null;
  // The string identifies the icon type: getIcon('cip_priority') finds it again.
  override getType() {
    return new Blockly.icons.IconType<PriorityIcon>('cip_priority');
  }
  // Build the SVG once, as children of svgRoot (Blockly removes them with the icon).
  override initView(pointerdownListener: (e: PointerEvent) => void): void {
    if (this.svgRoot) return;
    super.initView(pointerdownListener);
    Blockly.utils.dom.createSvgElement(Blockly.utils.Svg.RECT, { x: 3, y: 1, width: 2, height: 16, fill: '#ddd' }, this.svgRoot);
    this.flag = Blockly.utils.dom.createSvgElement(Blockly.utils.Svg.PATH, { d: 'M5 2 L16 6 L5 10 Z', fill: LEVELS[this.level]! }, this.svgRoot);
  }
  override getSize() {
    return new Blockly.utils.Size(18, 18);
  }
  // Icons with larger weights are drawn after smaller ones.
  override getWeight() {
    return 5;
  }
  override isShownWhenCollapsed() {
    return true;
  }
  override onClick() {
    this.setLevel((this.level + 1) % LEVELS.length);
  }
  setLevel(level: number) {
    this.level = level;
    this.flag?.setAttribute('fill', LEVELS[level]!);
  }
}

Blockly.Extensions.register('cip_add_priority', function (this: Blockly.Block) {
  this.addIcon(new PriorityIcon(this));
});
Blockly.defineBlocksWithJsonArray([
  { type: 'cip_task', message0: 'task %1', args0: [{ type: 'field_input', name: 'TITLE', text: 'Pay the invoice' }], previousStatement: null, nextStatement: null, colour: 230, extensions: ['cip_add_priority'] },
]);
javascriptGenerator.forBlock['cip_task'] = (b, g) => {
  const icon = b.getIcon('cip_priority') as PriorityIcon;
  return `addTask(${g.quote_(b.getFieldValue('TITLE'))}, { priority: ${icon.level} });\n`;
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click the flag on a task to raise its priority.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  const titles = ['Pay the invoice', 'Book the venue', 'Order flowers'];
  titles.forEach((t, i) => Blockly.serialization.blocks.append({ type: 'cip_task', x: 24, y: 24 + i * 50, fields: { TITLE: t } }, workspace));
  const code = stage.code('JavaScript', stage.preview ? 240 : 320);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  // Icon clicks fire no block events, so refresh on the UI click event too.
  workspace.addChangeListener(() => update());
  update();
  stage.demo(900, (i) => {
    const b = workspace.getTopBlocks(true)[i % 3]!;
    (b.getIcon('cip_priority') as PriorityIcon).setLevel((i + 1) % LEVELS.length);
    update();
  });
  return stage.dispose;
}
