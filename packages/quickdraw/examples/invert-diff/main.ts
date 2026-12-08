// invertDiff plus applyDiff reverses the last change by hand
import { createQuickdraw, invertDiff, type BoardRecord, type Diff, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createStage } from '../../shared/stage.ts';

const geo = (id: string, x: number, y: number, kind: 'rectangle' | 'ellipse' | 'star', color: 'blue' | 'green' | 'yellow', z: number): ShapeRecord => ({
  id: `shape:inv-${id}`,
  typeName: 'shape',
  type: 'geo',
  x,
  y,
  rot: 0,
  z,
  props: { geo: kind, w: 130, h: 110, color, size: 'm', dash: 'draw', fill: 'semi', font: 'draw', label: id },
});
const BASE = [geo('box', 30, 50, 'rectangle', 'blue', 1), geo('ball', 220, 50, 'ellipse', 'green', 2)];
const STAR = geo('star', 410, 50, 'star', 'yellow', 3);

// Records shortened to "type @ x,y" so a diff fits on screen.
const tag = (r: BoardRecord) => (r.typeName === 'asset' ? 'asset' : `${r.type} '${r.id.slice(-6)}' @ ${Math.round(r.x)},${Math.round(r.y)}`);
const brief = (d: Diff) =>
  JSON.stringify(
    {
      added: Object.values(d.added).map(tag),
      removed: Object.values(d.removed).map(tag),
      updated: Object.values(d.updated).map(([a, b]) => [tag(a), tag(b)]),
    },
    null,
    1,
  );

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Make a change, then press "Invert last diff": the board goes back. Press it again and the change returns.' });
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
  const load = () => store.loadSnapshot({ document: { store: Object.fromEntries(BASE.map((r) => [r.id, r])) } }, 'remote');
  load();
  editor.setCamera(cameraFor(editor, { x: 0, y: 20, w: 560, h: 180 }));
  editor.setTool('select');

  // The newest diff of any source. Applying its inverse emits a diff too, so pressing again flips back.
  let last: Diff | null = null;
  stage.onDispose(
    store.listen((d) => {
      last = d;
      stage.info(`last diff\n${brief(d)}\n\ninvertDiff(last)\n${brief(invertDiff(d))}`);
    }),
  );
  const invert = () => {
    if (last) store.applyDiff(invertDiff(last), 'remote');
  };

  const add = () => {
    if (!store.has(STAR.id)) store.put(STAR);
  };
  const move = () => {
    const b = store.get('shape:inv-box') as ShapeRecord;
    store.update(b.id, { x: b.x > 100 ? 30 : 170 });
  };
  const remove = () => store.remove(['shape:inv-ball']);
  stage.button('Add a star', { onClick: add });
  stage.button('Move the box', { onClick: move });
  stage.button('Remove the ball', { onClick: remove });
  stage.button('Invert last diff', { onClick: invert });

  stage.play(async () => {
    if (!stage.preview) return;
    const step = async (label: string, change: () => void) => {
      stage.say(label);
      change();
      await stage.wait(1500);
      stage.say('applyDiff(invertDiff(diff))');
      invert();
      await stage.wait(1500);
    };
    for (;;) {
      load();
      await stage.wait(700);
      await step('store.put(star): diff adds it', add);
      await step('store.update(box, { x }): diff moves it', move);
      await step('store.remove(ball): diff removes it', remove);
    }
  });

  return stage.dispose;
};

export default mount;
