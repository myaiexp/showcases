// A sticky-note icon that opens its own speech-bubble with custom content
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

class NoteBubble extends Blockly.bubbles.Bubble {
  constructor(workspace: Blockly.WorkspaceSvg, anchor: Blockly.utils.Coordinate, ownerRect: Blockly.utils.Rect, text: string) {
    super(workspace, anchor, ownerRect);
    // Everything in the bubble head is a child of contentContainer.
    const t = Blockly.utils.dom.createSvgElement(Blockly.utils.Svg.TEXT, { x: 8, y: 20, fill: '#222', 'font-size': '14' }, this.contentContainer);
    t.appendChild(document.createTextNode(text));
    const box = t.getBBox();
    // Tell the bubble how big its content is so the border can surround it.
    this.setSize(new Blockly.utils.Size(box.width + 16 + Blockly.bubbles.Bubble.DOUBLE_BORDER, box.height + 16 + Blockly.bubbles.Bubble.DOUBLE_BORDER), true);
  }
}

class StickyIcon extends Blockly.icons.Icon implements Blockly.IHasBubble {
  private bubble: NoteBubble | null = null;
  text = 'Remember to ask about parking.';
  override getType() {
    return new Blockly.icons.IconType<StickyIcon>('cib_sticky');
  }
  override initView(pointerdownListener: (e: PointerEvent) => void) {
    if (this.svgRoot) return;
    super.initView(pointerdownListener);
    Blockly.utils.dom.createSvgElement(Blockly.utils.Svg.RECT, { width: 16, height: 16, rx: 2, fill: '#ffe66d' }, this.svgRoot);
  }
  override getSize() {
    return new Blockly.utils.Size(18, 18);
  }
  override onClick() {
    void this.setBubbleVisible(!this.bubbleIsVisible());
  }
  bubbleIsVisible() {
    return !!this.bubble;
  }
  getBubble() {
    return this.bubble;
  }
  async setBubbleVisible(visible: boolean) {
    if (!!this.bubble === visible) return;
    // Wait for queued renders so the icon is positioned before the bubble anchors to it.
    await Blockly.renderManagement.finishQueuedRenders();
    if (visible) {
      const size = this.getSize();
      const anchor = Blockly.utils.Coordinate.sum(this.workspaceLocation, new Blockly.utils.Coordinate(size.width / 2, size.height / 2));
      const b = (this.sourceBlock as Blockly.BlockSvg).getSvgRoot().getBBox();
      const rect = new Blockly.utils.Rect(b.y, b.y + b.height, b.x, b.x + b.width);
      this.bubble = new NoteBubble(this.sourceBlock.workspace as Blockly.WorkspaceSvg, anchor, rect, this.text);
    } else {
      this.bubble?.dispose();
      this.bubble = null;
    }
  }
  // The bubble does not follow the block by itself.
  override onLocationChange(origin: Blockly.utils.Coordinate) {
    super.onLocationChange(origin);
    const size = this.getSize();
    this.bubble?.setAnchorLocation(Blockly.utils.Coordinate.sum(this.workspaceLocation, new Blockly.utils.Coordinate(size.width / 2, size.height / 2)));
  }
  override dispose() {
    super.dispose();
    this.bubble?.dispose();
  }
}
Blockly.Extensions.register('cib_add_sticky', function (this: Blockly.Block) {
  this.addIcon(new StickyIcon(this));
});
Blockly.defineBlocksWithJsonArray([
  { type: 'cib_meeting', message0: 'meeting with %1', args0: [{ type: 'field_input', name: 'WHO', text: 'the landlord' }], colour: 20, extensions: ['cib_add_sticky'] },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Click the yellow square to open and close its bubble.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  const block = Blockly.serialization.blocks.append({ type: 'cib_meeting', x: 60, y: 90 }, workspace);
  const icon = block.getIcon('cib_sticky') as StickyIcon;
  stage.demo(1800, (i) => void icon.setBubbleVisible(i % 2 === 0));
  stage.onDispose(() => void icon.setBubbleVisible(false));
  return stage.dispose;
}
