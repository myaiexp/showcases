// A RenderInfo subclass that reports the rows and elements it measured
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { sample } from '../../shared/renderer-sample.ts';

/** Where measured layouts go: one reporter per workspace. */
const reporters = new WeakMap<Blockly.Workspace, (text: string) => void>();

class InspectingInfo extends Blockly.blockRendering.RenderInfo {
  // measure() builds the rows from the block's definition. Look at them afterwards.
  override measure() {
    super.measure();
    const blockType = this.block_.type;
    const kind = (row: (typeof this.rows)[number]) =>
      row === this.topRow ? 'top' : row === this.bottomRow ? 'bottom' : row.hasStatement ? 'statement' : row.hasExternalInput ? 'external' : 'input';
    const summary = this.rows.map((row, i) => `  row ${i} ${kind(row).padEnd(10)} ${row.elements.length} elements`).join('\n');
    reporters.get(this.block_.workspace)?.(`${blockType}: ${this.rows.length} rows\n${summary}`);
  }
}
class InspectingRenderer extends Blockly.blockRendering.Renderer {
  // Only the render info is replaced; every other component stays the default.
  protected override makeRenderInfo_(block: Blockly.BlockSvg) {
    return new InspectingInfo(this, block);
  }
}
Blockly.blockRendering.register('rri_inspecting', InspectingRenderer);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'Edit a field or drag a block: the last measured block is listed.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, renderer: 'rri_inspecting', zoom: { startScale: stage.preview ? 0.9 : 1.1 } }));
  const out = stage.code('Last measured block', stage.preview ? 260 : 340);
  reporters.set(workspace, (t) => (out.textContent = t));
  Blockly.serialization.workspaces.load(sample, workspace);
  const blocks = workspace.getAllBlocks(true).filter((b) => !b.isShadow());
  stage.demo(1400, (i) => blocks[i % blocks.length]!.queueRender());
  return stage.dispose;
}
