// editor.exportImage with background, scale and margin controls
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw on the board: the PNG on the right is exported again with the options below. The checkerboard shows transparency.' });
  const board = stage.own(
    createQuickdraw({ container: stage.pane({ label: 'board' }), theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }),
  );
  const { editor } = board;
  for (const rec of sampleBoard()) editor.store.put(rec, 'remote');
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 380 }));

  // Output pane: a checkerboard behind the exported PNG, so transparent pixels show.
  const out = stage.pane({ label: 'PNG' });
  out.style.cssText += `;display:grid;place-items:center;background:conic-gradient(#2b2e35 25%, #1f2127 0 50%, #2b2e35 0 75%, #1f2127 0) 0 0 / 16px 16px`;
  const img = document.createElement('img');
  img.alt = 'exported PNG';
  img.style.cssText = 'max-width:96%;max-height:96%;object-fit:contain;display:block';
  out.append(img);

  const opts = { background: true, scale: 2, margin: 48 };
  let url = '';
  let busy = false;
  let again = false;
  const refresh = async () => {
    if (busy) {
      again = true;
      return;
    }
    busy = true;
    const blob = await editor.exportImage({ ...opts }); // the call this example is about
    busy = false;
    if (!blob || stage.disposed) return;
    const next = URL.createObjectURL(blob);
    img.src = next;
    if (url) URL.revokeObjectURL(url);
    url = next;
    img.onload = () => {
      const text = `background: ${opts.background}, scale: ${opts.scale}, margin: ${opts.margin}`;
      stage.say(`${text}  ·  ${img.naturalWidth}×${img.naturalHeight}px, ${(blob.size / 1024).toFixed(1)} KB`);
      stage.info(`editor.exportImage({ ${text} })\nPNG ${img.naturalWidth}×${img.naturalHeight}px, ${blob.size.toLocaleString()} bytes`);
    };
    if (again) {
      again = false;
      void refresh();
    }
  };
  stage.onDispose(() => url && URL.revokeObjectURL(url));

  let wait: (() => void) | null = null;
  const queue = () => {
    wait?.();
    wait = stage.after(150, () => void refresh());
  };
  stage.onDispose(editor.store.listen(queue));

  const bg = stage.toggle('background', { checked: opts.background, onChange: (v) => ((opts.background = v), queue()) });
  const sc = stage.slider('scale', { min: 0.5, max: 3, step: 0.5, value: opts.scale, onInput: (v) => ((opts.scale = v), queue()) });
  const mg = stage.slider('margin', { min: 0, max: 160, step: 8, value: opts.margin, onInput: (v) => ((opts.margin = v), queue()) });
  void refresh();

  if (stage.preview) {
    const sets = [
      { background: true, scale: 2, margin: 48 },
      { background: false, scale: 1, margin: 0 },
      { background: true, scale: 1, margin: 120 },
      { background: false, scale: 3, margin: 24 },
    ];
    stage.every(2400, (i) => {
      Object.assign(opts, sets[(i + 1) % sets.length]);
      bg?.set(opts.background);
      sc?.set(opts.scale);
      mg?.set(opts.margin);
      queue();
    });
  }

  return stage.dispose;
};

export default mount;
