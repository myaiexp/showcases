// setSelectedGeoKind re-kinds selected shapes in place
import { createQuickdraw, GEO_IDS, type ColorId, type GeoId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS: ColorId[] = ['blue', 'violet', 'green', 'orange'];
const seed = (): ShapeRecord[] =>
  COLORS.map((color, i) => ({
    id: `shape:kind-${i}`,
    typeName: 'shape',
    type: 'geo',
    x: 20 + i * 150,
    y: 60,
    rot: 0,
    z: i + 1,
    props: { geo: 'rectangle', w: 130, h: 120, color, size: 'm', dash: 'draw', fill: 'semi', font: 'draw', label: '' },
  }));
const id = (i: number) => `shape:kind-${i}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Select one or more shapes, then pick a kind. Select two different kinds and the readout says null.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'dots',
      hideUi: true,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  const { store } = editor;
  const load = () => {
    store.loadSnapshot({ document: { store: Object.fromEntries(seed().map((s) => [s.id, s])) } }, 'remote');
    editor.setSelection([]);
  };
  load();
  editor.setTool('select');
  editor.setCamera(cameraFor(editor, { x: 0, y: 30, w: 610, h: 200 }));

  const pick = stage.select<GeoId>('re-kind selection to', {
    options: GEO_IDS.map((g) => ({ value: g, label: g })),
    value: 'rectangle',
    onChange: (kind) => editor.setSelectedGeoKind(kind),
  });

  // undefined: no geo shape selected. null: the selected shapes disagree. Otherwise their shared kind.
  const describe = () => {
    const kind = editor.selectedGeoKind();
    if (typeof kind === 'string') pick?.set(kind);
    stage.info(`editor.selectedGeoKind() = ${kind === null ? 'null  (mixed kinds)' : kind === undefined ? 'undefined  (no geo shape selected)' : `'${kind}'`}`);
    return kind;
  };
  for (const ev of ['selection', 'change', 'tool'] as const) stage.onDispose(editor.on(ev, describe));
  describe();

  const kindLine = (): string => {
    const k = editor.selectedGeoKind();
    return k === null ? 'null (mixed)' : k === undefined ? 'undefined' : `'${k}'`;
  };

  stage.play(async () => {
    do {
      load();
      await stage.wait(600);
      editor.setSelection([0, 1, 2, 3].map(id));
      stage.say(`all four selected: selectedGeoKind() is ${kindLine()}`);
      await stage.wait(1300);
      for (const kind of ['ellipse', 'star', 'hexagon', 'cloud'] as const) {
        editor.setSelectedGeoKind(kind);
        stage.say(`setSelectedGeoKind('${kind}')`);
        await stage.wait(1100);
      }
      editor.setSelection([id(0), id(1)]);
      editor.setSelectedGeoKind('diamond');
      editor.setSelection([0, 1, 2, 3].map(id));
      stage.say(`two kinds selected: selectedGeoKind() is ${kindLine()}`);
      await stage.wait(1800);
      editor.setSelection([]);
      stage.say(`nothing selected: selectedGeoKind() is ${kindLine()}`);
      await stage.wait(1300);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
