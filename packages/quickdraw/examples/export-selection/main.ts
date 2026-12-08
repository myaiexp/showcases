// exportImage with ids from the selection, on a transparent background
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a shape, or drag a box round several: the selection is exported alone, with a transparent background.' });
  const board = stage.own(
    createQuickdraw({ container: stage.pane({ label: 'board' }), theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }),
  );
  const { editor } = board;
  const sample = sampleBoard();
  for (const rec of sample) editor.store.put(rec, 'remote');
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 380 }));
  editor.setTool('select');

  const out = stage.pane({ label: 'selection.png' });
  out.style.cssText += `;display:grid;place-items:center;background:conic-gradient(#2b2e35 25%, #1f2127 0 50%, #2b2e35 0 75%, #1f2127 0) 0 0 / 16px 16px`;
  const img = document.createElement('img');
  img.style.cssText = 'max-width:90%;max-height:90%;object-fit:contain;display:none';
  img.alt = 'PNG of the selection';
  out.append(img);

  let url = '';
  let ticket = 0;
  const refresh = async () => {
    const mine = ++ticket;
    const ids = new Set(editor.selection); // the call this example is about
    if (!ids.size) {
      img.style.display = 'none';
      stage.info('editor.selection is empty: nothing to export. exportImage with an empty set would return null.');
      return;
    }
    const blob = await editor.exportImage({ background: false, ids, margin: 16, scale: 2 });
    if (!blob || mine !== ticket || stage.disposed) return;
    const next = URL.createObjectURL(blob);
    img.src = next;
    img.style.display = 'block';
    if (url) URL.revokeObjectURL(url);
    url = next;
    stage.say(`${ids.size} shape${ids.size === 1 ? '' : 's'} selected → ${(blob.size / 1024).toFixed(1)} KB PNG`);
    stage.info(`editor.exportImage({ background: false, ids: new Set(editor.selection) })\n${ids.size} id(s): ${[...ids].join(', ')}\nblob ${blob.size.toLocaleString()} bytes`);
  };
  stage.onDispose(() => url && URL.revokeObjectURL(url));
  stage.onDispose(editor.on('selection', () => void refresh()));

  // Pick what to select in turn: each box, the note, the title, then two shapes together.
  const picks = sample.filter((r) => ['geo', 'note', 'text', 'draw'].includes(r.type)).map((r) => [r.id]);
  picks.push([sample[2]!.id, sample[3]!.id]);
  let turn = 0;
  const next = () => editor.setSelection(picks[turn++ % picks.length]!);
  stage.button('Select next', { onClick: next });
  stage.button('Select all', { onClick: () => editor.selectAll() });

  next();
  if (stage.preview) stage.every(1800, next); // a card walks through the picks on its own

  return stage.dispose;
};

export default mount;
