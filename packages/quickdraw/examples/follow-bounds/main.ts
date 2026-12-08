// followBounds frames one shape at a time and fitContent finishes the tour
import { createQuickdraw, pageBounds, type Bounds, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Next frames the next shape with followBounds; Fit content shows them all again.' });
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
  for (const rec of recs) store.put(rec, 'remote');
  const shapes: ShapeRecord[] = recs.filter((s) => s.type !== 'highlight');
  const all = () => cameraFor(editor, { x: -10, y: -10, w: 660, h: 400 });
  editor.setCamera(all());
  editor.setTool('hand');

  let animate = 700;
  let at = -1;
  // followBounds fills the whole view with the rect (cover-fit), so pad it for some air.
  const follow = (s: ShapeRecord) => {
    const b = pageBounds(s);
    const pad = Math.max(30, Math.max(b.w, b.h) * 0.25);
    const padded: Bounds = { x: b.x - pad, y: b.y - pad, w: b.w + pad * 2, h: b.h + pad * 2 };
    editor.followBounds(padded, { animate });
    stage.say(`followBounds(pageBounds(${s.type}))`);
    stage.info(`followBounds({ x: ${Math.round(padded.x)}, y: ${Math.round(padded.y)}, w: ${Math.round(padded.w)}, h: ${Math.round(padded.h)} }, { animate: ${animate} })`);
  };
  const next = () => {
    at = (at + 1) % shapes.length;
    follow(shapes[at]!);
  };
  const fit = () => {
    at = -1;
    editor.fitContent({ animate });
    stage.say('fitContent({ animate })');
    stage.info(`fitContent({ animate: ${animate} })  ->  contentBounds() = ${JSON.stringify(editor.contentBounds(), (_, v: unknown) => (typeof v === 'number' ? Math.round(v) : v))}`);
  };
  stage.button('Next shape', { onClick: next });
  stage.button('Fit content', { onClick: fit });
  stage.toggle('animate', { checked: true, onChange: (on) => (animate = on ? 700 : 0) });

  stage.play(async () => {
    if (!stage.preview) return;
    for (;;) {
      fit();
      await stage.wait(1500);
      for (let i = 0; i < shapes.length; i++) {
        next();
        await stage.wait(1500);
      }
    }
  });

  return stage.dispose;
};

export default mount;
