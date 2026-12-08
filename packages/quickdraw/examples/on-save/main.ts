// The onSave option collects toolbar exports in a strip, with no download
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const MAX = 8;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    direction: 'column',
    hint: 'Open the ⋮ menu and choose an export: nothing downloads, the PNG is handed to onSave and collected below.',
  });

  const boardPane = stage.pane({ grow: 4 });
  // The strip under the board: newest first, each frame a PNG the board handed over.
  const strip = stage.pane({ grow: stage.preview ? 0.9 : 0.8 });
  strip.style.cssText += `;display:flex;gap:6px;padding:6px;box-sizing:border-box;overflow:hidden;
    background:conic-gradient(#2b2e35 25%, #1f2127 0 50%, #2b2e35 0 75%, #1f2127 0) 0 0 / 14px 14px`;
  const frames: { el: HTMLElement; url: string }[] = [];
  let count = 0;

  // The callback this example is about: it gets the finished PNG and the background flag.
  const onSave = (blob: Blob, background: boolean) => {
    count++;
    const url = URL.createObjectURL(blob);
    const item = document.createElement('img');
    item.src = url;
    item.title = `${background ? 'paper' : 'transparent'}, ${(blob.size / 1024).toFixed(1)} KB`;
    item.style.cssText = 'height:100%;width:auto;max-width:34%;object-fit:contain;flex:none;border-radius:3px;outline:1px solid rgba(255,255,255,0.2)';
    strip.prepend(item);
    frames.unshift({ el: item, url });
    for (const old of frames.splice(MAX)) {
      old.el.remove();
      URL.revokeObjectURL(old.url);
    }
    stage.say(`onSave #${count}: ${background ? 'on paper' : 'transparent'}, ${(blob.size / 1024).toFixed(1)} KB`);
    stage.info(`onSave(blob, background) called ${count}×\nlast: ${blob.type}, ${blob.size.toLocaleString()} bytes, background ${background}`);
  };
  stage.onDispose(() => frames.splice(0).forEach((f) => URL.revokeObjectURL(f.url)));

  const board = stage.own(
    createQuickdraw({
      container: boardPane,
      theme: 'dark',
      grid: 'dots',
      hideUi: stage.preview,
      watermark: !stage.preview,
      onSave,
    }),
  );
  const { editor } = board;
  for (const rec of sampleBoard()) editor.store.put(rec, 'remote');
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 380 }));

  // The same export the menu runs, from code: exportImage, then hand the blob to onSave.
  const exportNow = async (background: boolean, ids: Set<string> | null = null) => {
    const blob = await editor.exportImage({ background, ids, scale: 1 });
    if (blob && !stage.disposed) onSave(blob, background);
  };
  stage.button('Export with paper', { onClick: () => void exportNow(true, editor.selection.size ? new Set(editor.selection) : null) });
  stage.button('Export transparent', { onClick: () => void exportNow(false, editor.selection.size ? new Set(editor.selection) : null) });

  if (stage.preview) {
    const shapes = editor.store.shapes(); // the card selects a different part before each export
    stage.every(1500, (i) => {
      editor.setSelection(i % 3 === 2 ? [] : [shapes[i % shapes.length]!.id]);
      void exportNow(i % 2 === 0, editor.selection.size ? new Set(editor.selection) : null);
    });
  }

  return stage.dispose;
};

export default mount;
