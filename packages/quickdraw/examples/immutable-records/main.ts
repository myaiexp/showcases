// store.update swaps in a new object; old references keep old values
import { createQuickdraw, Store, type ColorId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createStage } from '../../shared/stage.ts';

const ID = 'shape:imm-star';
const star = (): ShapeRecord => ({
  id: ID,
  typeName: 'shape',
  type: 'geo',
  x: 30,
  y: 40,
  rot: 0,
  z: 1,
  props: { geo: 'star', w: 140, h: 130, color: 'yellow', size: 'm', dash: 'draw', fill: 'solid', font: 'draw', label: '' },
});
const COLORS: ColorId[] = ['yellow', 'orange', 'red', 'violet', 'blue', 'green'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The right board draws the record object we grabbed at the start. Updating the store never reaches it.' });
  const store = new Store();
  const live = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'store.get(id), now' }),
      store,
      theme: 'dark',
      grid: 'dots',
      hideUi: true,
      watermark: !stage.preview,
    }),
  );
  // A second store that only ever holds the old object itself, not a copy.
  const heldStore = new Store();
  const kept = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'the reference we kept' }),
      store: heldStore,
      theme: 'dark',
      grid: 'dots',
      hideUi: true,
      watermark: false,
    }),
  );
  for (const b of [live, kept]) b.editor.setCamera(cameraFor(b.editor, { x: 0, y: 20, w: 400, h: 180 }, 0.04));

  let held: ShapeRecord = star();
  let step = 0;
  const report = () => {
    const now = store.get(ID) as ShapeRecord;
    stage.info(
      `held = store.get(id)        held.x = ${held.x}, held.props.color = '${held.props.color}'\n` +
        `now  = store.get(id)        now.x  = ${now.x}, now.props.color  = '${now.props.color}'\n` +
        `held === now                ${held === now}\n` +
        `held.props === now.props    ${held.props === now.props}${held.props === now.props ? '   (the patch had no props, so the object is shared)' : '   (a props patch made a fresh object)'}`,
    );
    stage.say(`held.x ${held.x}, now.x ${now.x}  |  held === now: ${held === now}`);
  };
  const take = () => {
    held = store.get(ID) as ShapeRecord;
    heldStore.loadSnapshot({ document: { store: { [held.id]: held } } }, 'remote');
    report();
  };
  const reset = () => {
    step = 0;
    store.loadSnapshot({ document: { store: { [ID]: star() } } }, 'remote');
    take();
  };
  const move = () => {
    const now = store.get(ID) as ShapeRecord;
    store.update(ID, { x: now.x >= 230 ? 30 : now.x + 50 });
    report();
  };
  const recolor = () => {
    store.update(ID, { props: { color: COLORS[++step % COLORS.length]! } });
    report();
  };
  stage.button('store.update x', { onClick: move });
  stage.button('store.update color', { onClick: recolor });
  stage.button('Keep the current record', { onClick: take });
  reset();

  stage.play(async () => {
    if (!stage.preview) return;
    for (;;) {
      reset();
      await stage.wait(1400);
      move();
      await stage.wait(1500);
      move();
      await stage.wait(1500);
      recolor();
      await stage.wait(1800);
    }
  });

  return stage.dispose;
};

export default mount;
