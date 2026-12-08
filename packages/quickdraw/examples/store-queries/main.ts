// The store read API (get, ids, shapes, size, maxZ, asset) live
import { createQuickdraw, type AssetRecord, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const ASSET = 'asset:queries';
// A picture painted in code: an asset record needs a src, and a canvas data URL needs no network.
const asset = (): AssetRecord => {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 48;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = '#4263eb';
    g.fillRect(0, 0, 64, 48);
    g.fillStyle = '#ffd166';
    g.beginPath();
    g.arc(32, 24, 14, 0, Math.PI * 2);
    g.fill();
  }
  return { id: ASSET, typeName: 'asset', src: c.toDataURL('image/png'), w: 64, h: 48 };
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw and delete: the numbers are the store’s own answers. "Add image" writes an asset record and a shape that uses it.' });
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
  const hand = createGhost(stage, editor);
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 560, h: 330 }));

  const read = () => {
    const a = store.asset(ASSET);
    const last = store.ids().at(-1);
    stage.info(
      `store.size            ${store.size}\n` +
        `store.ids().length    ${store.ids().length}\n` +
        `store.shapes().length ${store.shapes().length}   (records that are not assets)\n` +
        `store.maxZ()          ${store.maxZ()}\n` +
        `store.minZ()          ${store.minZ()}   (it starts counting from 0)\n` +
        `store.asset('${ASSET}')  ${a ? `{ w: ${a.w}, h: ${a.h} }` : 'null'}\n` +
        `store.get(last id)    ${last ? `type '${(store.get(last) as ShapeRecord).type ?? 'asset'}'` : 'undefined'}`,
    );
    stage.say(`size ${store.size} · shapes ${store.shapes().length} · maxZ ${store.maxZ()} · minZ ${store.minZ()} · asset ${a ? 'yes' : 'null'}`);
  };
  stage.onDispose(store.listen(read));
  read();

  const addImage = (x = 400, y = 40): string => {
    const id = `shape:queries-img-${store.size}`;
    store.transact(() => {
      store.put(asset());
      store.put({ id, typeName: 'shape', type: 'image', x, y, rot: 0, z: store.maxZ() + 1, props: { w: 128, h: 96, assetId: ASSET } });
    });
    return id;
  };
  stage.button('Add image', { onClick: () => addImage(40 + Math.random() * 380, 40 + Math.random() * 160) });
  stage.button('Send selection to back', { onClick: () => editor.sendToBack() });
  stage.button('Delete selection', { onClick: () => editor.deleteSelection() });
  stage.button('Clear board', { onClick: () => store.loadSnapshot({ document: { store: {} } }, 'remote') });

  stage.play(async () => {
    do {
      store.loadSnapshot({ document: { store: {} } }, 'remote');
      editor.setSelection([]);
      editor.setStyle('color', 'light-blue');
      editor.setStyle('fill', 'semi');
      editor.setGeoKind('rectangle');
      editor.setTool('geo');
      await hand.drag([[40, 40], [220, 150]], { ms: 450 });
      const boxId = [...editor.selection][0]!;
      editor.setSelection([]);
      editor.setStyle('color', 'orange');
      editor.setTool('draw');
      await hand.drag(wave(300, 20, 2).map(([x, y]) => [x + 40, y + 230] as const), { ms: 700 });
      hand.hide();
      await stage.wait(700);
      const imgId = addImage();
      await stage.wait(1300);
      editor.setSelection([boxId]);
      editor.sendToBack();
      await stage.wait(1500);
      editor.setSelection([imgId]);
      editor.deleteSelection();
      await stage.wait(2400);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
