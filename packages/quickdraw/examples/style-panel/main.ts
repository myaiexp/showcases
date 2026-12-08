// A style panel of our own on setStyle and currentStyles
import {
  COLOR_IDS, DASH_IDS, FILL_IDS, SIZE_IDS, createQuickdraw,
  type ColorId, type DashId, type FillId, type GeoId, type ShapeRecord, type SizeId, type ToolId,
} from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const geo = (id: string, x: number, w: number, h: number, kind: GeoId, z: number): ShapeRecord => ({
  id: `shape:${id}`,
  typeName: 'shape',
  type: 'geo',
  x,
  y: 40,
  rot: 0,
  z,
  props: { geo: kind, w, h, color: 'blue', size: 'm', dash: 'draw', fill: 'semi', font: 'draw', label: '' },
});
const SHAPES = [geo('a', 20, 170, 120, 'rectangle', 1), geo('b', 220, 170, 120, 'ellipse', 2), geo('c', 420, 170, 120, 'star', 3)];

const opts = <T extends string>(ids: readonly T[]) => ids.map((v) => ({ value: v, label: v }));

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a shape to select it, then change a style: the shape changes. Deselect and it is the pen instead.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'dots',
      hideUi: true, // our selects are the style panel
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  const { store } = editor;
  store.loadSnapshot({ document: { store: Object.fromEntries(SHAPES.map((s) => [s.id, s])) } }, 'remote');
  editor.setCamera(cameraFor(editor, { x: 0, y: 20, w: 560, h: 220 }));
  editor.setTool('select');
  const hand = createGhost(stage, editor);

  // Every select calls setStyle; a null value in currentStyles() means the selection disagrees.
  const color = stage.select<ColorId>('color', { options: opts(COLOR_IDS), value: 'blue', onChange: (v) => editor.setStyle('color', v) });
  const size = stage.select<SizeId>('size', { options: opts(SIZE_IDS), value: 'm', onChange: (v) => editor.setStyle('size', v) });
  const dash = stage.select<DashId>('dash', { options: opts(DASH_IDS), value: 'draw', onChange: (v) => editor.setStyle('dash', v) });
  const fill = stage.select<FillId>('fill', { options: opts(FILL_IDS), value: 'semi', onChange: (v) => editor.setStyle('fill', v) });
  const tool = stage.select<ToolId>('tool', {
    options: opts<ToolId>(['select', 'draw', 'geo', 'arrow']),
    value: 'select',
    onChange: (v) => editor.setTool(v),
  });

  const refresh = () => {
    const cs = editor.currentStyles();
    if (cs.color) color?.set(cs.color as ColorId);
    if (cs.size) size?.set(cs.size as SizeId);
    if (cs.dash) dash?.set(cs.dash as DashId);
    if (cs.fill) fill?.set(cs.fill as FillId);
    if (['select', 'draw', 'geo', 'arrow'].includes(editor.tool)) tool?.set(editor.tool);
    const n = editor.selection.size;
    stage.info(
      `editor.currentStyles() = ${JSON.stringify(cs)}\n` +
        (n ? `${n} selected: setStyle restyles them` : 'nothing selected: setStyle sets the pen for the next shape'),
    );
  };
  for (const ev of ['styles', 'selection', 'tool'] as const) stage.onDispose(editor.on(ev, refresh));
  refresh();

  const pick = (id: string, label: string) => {
    editor.setSelection([`shape:${id}`]);
    stage.say(label);
  };

  stage.play(async () => {
    do {
      store.loadSnapshot({ document: { store: Object.fromEntries(SHAPES.map((s) => [s.id, s])) } }, 'remote');
      editor.setSelection([]);
      editor.setTool('select');
      await stage.wait(700);
      pick('a', "selected a: setStyle('color', 'red')");
      editor.setStyle('color', 'red');
      await stage.wait(900);
      editor.setStyle('fill', 'solid');
      stage.say("setStyle('fill', 'solid')");
      await stage.wait(900);
      pick('b', "selected b: setStyle('dash', 'dashed')");
      editor.setStyle('dash', 'dashed');
      editor.setStyle('color', 'green');
      await stage.wait(900);
      pick('c', "selected c: setStyle('size', 'xl')");
      editor.setStyle('size', 'xl');
      editor.setStyle('color', 'yellow');
      editor.setStyle('fill', 'pattern');
      await stage.wait(1100);
      editor.setSelection([]);
      stage.say('nothing selected: setStyle sets the pen');
      editor.setStyle('color', 'light-violet');
      editor.setStyle('size', 'l');
      editor.setStyle('dash', 'draw');
      editor.setTool('draw');
      await hand.drag(wave(500, 18, 3).map(([x, y]) => [x + 30, y + 200] as const), { ms: 1100 });
      hand.hide();
      editor.setTool('select');
      // keep the pen where the next take expects it
      editor.setStyle('size', 'm');
      editor.setStyle('color', 'blue');
      editor.setStyle('fill', 'semi');
      await stage.wait(1400);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
