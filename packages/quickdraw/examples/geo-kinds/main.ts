// setGeoKind picks the geo tool's shape; a scripted drag draws all seven kinds
import { createQuickdraw, GEO_IDS, type ColorId, type GeoId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS: ColorId[] = ['blue', 'violet', 'red', 'orange', 'green', 'light-blue', 'yellow'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Choose a kind below, then drag on the board with the geo tool.' });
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

  // Picking a kind and arming the geo tool are two calls.
  const useKind = (kind: GeoId) => {
    editor.setGeoKind(kind);
    editor.setTool('geo');
  };

  const kindSelect = stage.select<GeoId>('geo kind', {
    options: GEO_IDS.map((g) => ({ value: g, label: g })),
    value: editor.geoKind,
    onChange: useKind,
  });
  // setGeoKind emits 'tool', so the select follows the toolbar's own shape picker too.
  stage.onDispose(
    editor.on('tool', () => {
      kindSelect?.set(editor.geoKind);
      stage.info(`editor.geoKind = '${editor.geoKind}'   editor.tool = '${editor.tool}'`);
    }),
  );

  stage.play(async () => {
    do {
      editor.clearBoard();
      editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 660, h: 330 }));
      for (const [i, kind] of GEO_IDS.entries()) {
        const x = 15 + (i % 4) * 160;
        const y = 15 + Math.floor(i / 4) * 160;
        editor.setSelection([]);
        editor.setStyle('color', COLORS[i]!);
        editor.setStyle('fill', 'semi');
        stage.say(`setGeoKind('${kind}'), drag`);
        useKind(kind);
        await hand.drag([[x, y], [x + 135, y + 130]], { ms: 450 });
        const made = store.get([...editor.selection][0]!) as ShapeRecord;
        store.update(made.id, { props: { label: kind } });
      }
      editor.setSelection([]);
      hand.hide();
      stage.say('seven kinds, one geo tool');
      await stage.wait(2400);
    } while (stage.preview);
    useKind('rectangle');
  });

  return stage.dispose;
};

export default mount;
