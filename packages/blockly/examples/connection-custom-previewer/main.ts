// A custom connection previewer that highlights replaced blocks and logs calls
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import './style.css';

const sinks = new WeakMap<Blockly.Workspace, (line: string) => void>();

class AnnouncingPreviewer extends Blockly.InsertionMarkerPreviewer {
  private note(draggedConn: Blockly.RenderedConnection, text: string) {
    sinks.get(draggedConn.getSourceBlock().workspace)?.(text);
  }
  // Insertion: the dragged connection will join an empty or in-between connection.
  override previewConnection(draggedConn: Blockly.RenderedConnection, staticConn: Blockly.RenderedConnection): void {
    super.previewConnection(draggedConn, staticConn);
    this.note(draggedConn, `previewConnection: ${draggedConn.getSourceBlock().type} -> ${staticConn.getSourceBlock().type}${staticConn.targetConnection ? ' (inserting between)' : ''}`);
  }
  // Replacement: an existing block would be bumped out. Add our own CSS class to it.
  override previewReplacement(draggedConn: Blockly.RenderedConnection, staticConn: Blockly.RenderedConnection, replacedBlock: Blockly.BlockSvg): void {
    super.previewReplacement(draggedConn, staticConn, replacedBlock);
    Blockly.utils.dom.addClass(replacedBlock.getSvgRoot(), 'cpv-doomed');
    this.note(draggedConn, `previewReplacement: ${replacedBlock.type} would be disconnected`);
  }
  override hidePreview(): void {
    super.hidePreview();
    for (const el of document.querySelectorAll('.cpv-doomed')) el.classList.remove('cpv-doomed');
  }
}
Blockly.registry.register(Blockly.registry.Type.CONNECTION_PREVIEWER, 'cpv_announcing', AnnouncingPreviewer);

Blockly.defineBlocksWithJsonArray([
  { type: 'cpv_step', message0: 'step: %1', args0: [{ type: 'field_input', name: 'T', text: 'step' }], previousStatement: null, nextStatement: null, colour: 160 },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 400, hint: 'Drag a step over the stack: insertions and replacements are announced.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 }, plugins: { connectionPreviewer: 'cpv_announcing' } }));
  const mk = (t: string, x = 0, y = 0, next?: object) => ({ type: 'cpv_step', x, y, fields: { T: t }, next: next ? { block: next } : undefined });
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [mk('wake up', 20, 20, mk('make tea')), mk('stretch', 250, 40)] } }, workspace);
  const out = stage.code('Previewer calls', stage.preview ? 250 : 330);
  const lines: string[] = [];
  sinks.set(workspace, (l) => {
    lines.unshift(l);
    out.textContent = lines.slice(0, 8).join('\n');
  });
  // Cards run the previewer's methods by timer, the way a drag would call them.
  const top = workspace.getTopBlocks(true) as Blockly.BlockSvg[];
  const drag = top.find((b) => b.getFieldValue('T') === 'stretch')!;
  const first = top.find((b) => b.getFieldValue('T') === 'wake up')!;
  stage.demo(1600, (i) => {
    const previewer = new AnnouncingPreviewer(drag);
    if (i % 2 === 0) previewer.previewConnection(drag.previousConnection!, first.nextConnection!);
    else previewer.previewReplacement(drag.previousConnection!, first.nextConnection!, first.getNextBlock() as Blockly.BlockSvg);
    stage.after(900, () => {
      previewer.hidePreview();
      previewer.dispose();
    });
  });
  return stage.dispose;
}
