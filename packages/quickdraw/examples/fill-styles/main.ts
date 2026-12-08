// The four fill styles on three shape kinds, drawn with the geo tool
import { createQuickdraw, FILL_IDS, type ColorId, type FillId, type GeoId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const ROWS: { kind: GeoId; color: ColorId }[] = [
  { kind: 'rectangle', color: 'blue' },
  { kind: 'ellipse', color: 'orange' },
  { kind: 'star', color: 'green' },
];

const header = (fill: FillId, col: number): ShapeRecord => ({
  id: `shape:fill-head-${fill}`,
  typeName: 'shape',
  type: 'text',
  x: col * 150 + 6,
  y: -34,
  rot: 0,
  z: col + 1,
  props: { text: fill, color: 'grey', size: 's', font: 'mono', autosize: true, scale: 1 },
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw with the geo tool: the fill select below sets the pen, and the toolbar has the same switch.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'none',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  const { store } = editor;
  const hand = createGhost(stage, editor);

  const heads = FILL_IDS.map(header);
  const seed = () => {
    store.loadSnapshot({ document: { store: Object.fromEntries(heads.map((r) => [r.id, r])) } }, 'remote');
    editor.setCamera(cameraFor(editor, { x: 0, y: -40, w: 600, h: 400 }, 0.05));
  };
  seed();

  // With nothing selected the select sets the pen; with a selection it would restyle that shape.
  const pen = stage.select<FillId>('pen fill', {
    options: FILL_IDS.map((f) => ({ value: f, label: f })),
    value: 'semi',
    onChange: (f) => {
      editor.setSelection([]);
      editor.setStyle('fill', f);
      editor.setTool('geo');
    },
  });
  stage.onDispose(editor.on('styles', () => pen?.set(editor.styles.fill)));

  stage.play(async () => {
    do {
      seed();
      for (const [r, { kind, color }] of ROWS.entries()) {
        for (const [c, fill] of FILL_IDS.entries()) {
          editor.setSelection([]);
          editor.setStyle('color', color);
          editor.setStyle('fill', fill);
          editor.setStyle('size', 'm');
          editor.setGeoKind(kind);
          editor.setTool('geo');
          stage.say(`setStyle('fill', '${fill}')`);
          const x = c * 150 + 10;
          const y = r * 125;
          await hand.drag([[x, y], [x + 120, y + 105]], { ms: 380 });
        }
      }
      editor.setSelection([]);
      hand.hide();
      stage.say('none, semi, solid, pattern');
      await stage.wait(2500);
    } while (stage.preview);
    editor.setStyle('fill', 'semi');
    editor.setGeoKind('rectangle');
    editor.setTool('geo');
  });

  return stage.dispose;
};

export default mount;
