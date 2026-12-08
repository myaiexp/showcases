// exportImage next to the live board: the corner mark is not in the PNG
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, sampleBoard, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left: the board with its mark (hover it). Right: the PNG exportImage makes of the same drawing. Draw and it re-exports.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'live board' }),
      theme: 'dark',
      grid: 'dots',
      hideUi: stage.preview,
      watermark: true, // this example is about the mark, so a card may show it too
    }),
  );
  const { editor } = board;
  const { store } = editor;
  for (const rec of sampleBoard()) store.put(rec, 'remote');
  const view = { x: 0, y: 0, w: 640, h: 380 };
  editor.setCamera(cameraFor(editor, view));
  const hand = createGhost(stage, editor);

  // The right pane holds an <img> that shows the exported blob.
  const out = stage.pane({ label: 'exportImage()' });
  out.style.cssText += ';display:grid;place-items:center;background:#22252c';
  const img = document.createElement('img');
  img.alt = 'PNG exported from the board';
  img.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;display:block';
  out.append(img);

  let url = '';
  let exporting = false;
  const refresh = async () => {
    if (exporting) return;
    exporting = true;
    const blob = await editor.exportImage({ background: true, scale: 1.5, margin: 24 });
    exporting = false;
    if (!blob || stage.disposed) return;
    const next = URL.createObjectURL(blob);
    img.src = next;
    if (url) URL.revokeObjectURL(url); // free the previous blob
    url = next;
    stage.info(`blob ${blob.type}, ${blob.size.toLocaleString()} bytes\nThe mark is an <a> inside the board's container; exportImage draws only the records.`);
  };
  stage.onDispose(() => url && URL.revokeObjectURL(url));

  let cancel: (() => void) | null = null;
  stage.onDispose(
    store.listen(() => {
      cancel?.();
      cancel = stage.after(300, () => void refresh());
    }),
  );
  void refresh();

  stage.play(async () => {
    do {
      stage.say('the board shows the mark; the export has none');
      editor.setTool('draw');
      await hand.drag(wave(280, 16, 3).map(([x, y]) => [x + 330, y + 55] as const), { ms: 900 });
      await hand.drag(loops(260, 34, 3).map(([x, y]) => [x + 340, y + 345] as const), { ms: 1000 });
      hand.hide();
      await stage.wait(2400);
      store.undo();
      store.undo();
      await stage.wait(900);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
