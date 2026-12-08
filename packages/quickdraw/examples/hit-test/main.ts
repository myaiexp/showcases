// editor.hitTest names the shape under a wandering pointer
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost, type Pt } from '../../shared/ghost.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move your own pointer over the board: whatever hitTest finds under it gets selected.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'dots',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  const { store } = editor;
  const recs = sampleBoard();
  store.loadSnapshot({ document: { store: Object.fromEntries(recs.map((r) => [r.id, r])) } }, 'remote');
  editor.setCamera(cameraFor(editor, { x: -10, y: -10, w: 660, h: 400 }));
  editor.setTool('select');
  const hand = createGhost(stage, editor);

  // One listener serves the real mouse and the scripted pointer: both reach the board as pointermove.
  const host = editor.container;
  // While a button is down the select tool is dragging; leave the selection to it.
  let pressed = false;
  host.addEventListener('pointerdown', () => (pressed = true), { signal: stage.signal });
  host.addEventListener('pointerup', () => (pressed = false), { signal: stage.signal });
  host.addEventListener(
    'pointermove',
    (e) => {
      if (pressed) return;
      const r = host.getBoundingClientRect();
      const p = editor.screenToPage(e.clientX - r.left, e.clientY - r.top);
      const hit = editor.hitTest(p.x, p.y);
      const same = hit ? editor.selection.size === 1 && editor.selection.has(hit.id) : editor.selection.size === 0;
      if (!same) editor.setSelection(hit ? [hit.id] : []);
      const where = `hitTest(${Math.round(p.x)}, ${Math.round(p.y)})`;
      stage.say(`${where} -> ${hit ? hit.type : 'null'}`);
      stage.info(`${where}\n-> ${hit ? `{ id: '${hit.id}', type: '${hit.type}', z: ${hit.z} }` : 'null'}   (tolerance 8 screen px)`);
    },
    { signal: stage.signal },
  );

  // A slow looping walk across the whole sample.
  const walk: Pt[] = Array.from({ length: 110 }, (_, i) => {
    const t = (i / 110) * Math.PI * 2;
    return [320 + Math.sin(t) * 300 + Math.sin(t * 3) * 20, 190 + Math.sin(t * 2 + 0.6) * 160] as const;
  });
  stage.play(async () => {
    if (!stage.preview) {
      // Full view: one lap to show it, then the pointer is yours.
      for (const [x, y] of walk.filter((_, i) => i % 2 === 0)) await hand.hover(x, y, 90);
      hand.hide();
      return;
    }
    for (;;) for (const [x, y] of walk) await hand.hover(x, y, 70);
  });

  return stage.dispose;
};

export default mount;
