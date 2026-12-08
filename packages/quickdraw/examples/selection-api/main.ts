// The selection API with a DOM box from selectionBounds
import { createQuickdraw, type ColorId, type GeoId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createStage } from '../../shared/stage.ts';

const geo = (id: string, x: number, y: number, w: number, h: number, kind: GeoId, color: ColorId, z: number): ShapeRecord => ({
  id: `shape:${id}`,
  typeName: 'shape',
  type: 'geo',
  x,
  y,
  rot: 0,
  z,
  props: { geo: kind, w, h, color, size: 'm', dash: 'draw', fill: 'solid', font: 'draw', label: id },
});
// Three overlapping boxes (blue lowest), and a star off to the side.
const seed = (): ShapeRecord[] => [
  geo('blue', 30, 40, 200, 140, 'rectangle', 'blue', 1),
  geo('red', 130, 90, 200, 140, 'rectangle', 'red', 2),
  geo('green', 230, 40, 200, 140, 'ellipse', 'green', 3),
  geo('star', 450, 80, 130, 130, 'star', 'yellow', 4),
];
const ids = (...names: string[]) => names.map((n) => `shape:${n}`);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click or drag-select shapes, then use the buttons. The orange box is selectionBounds().' });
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
  editor.setCamera(cameraFor(editor, { x: 0, y: 10, w: 610, h: 240 }));

  // selectionBounds() is in page space; pageToScreen puts a plain DOM box around it.
  const box = document.createElement('div');
  box.style.cssText = `position:absolute;z-index:30;pointer-events:none;box-sizing:border-box;border:2px dashed #ff9f43;
    border-radius:4px;display:none;left:0;top:0`;
  editor.container.append(box);
  stage.onDispose(() => box.remove());

  const place = () => {
    const b = editor.selectionBounds();
    if (!b) {
      box.style.display = 'none';
      stage.info('editor.selection = Set(0)   selectionBounds() = null');
      return;
    }
    const s = editor.pageToScreen(b.x, b.y);
    const pad = 7;
    box.style.display = 'block';
    box.style.transform = `translate(${s.x - pad}px, ${s.y - pad}px)`;
    box.style.width = `${b.w * editor.camera.z + pad * 2}px`;
    box.style.height = `${b.h * editor.camera.z + pad * 2}px`;
    const r = (n: number) => Math.round(n);
    stage.info(
      `editor.selection = Set(${editor.selection.size}) ${[...editor.selection].map((i) => i.replace('shape:', '')).join(', ')}\n` +
        `selectionBounds() = { x: ${r(b.x)}, y: ${r(b.y)}, w: ${r(b.w)}, h: ${r(b.h)} }\n` +
        `z of the selection: ${[...editor.selection].map((i) => (store.get(i) as ShapeRecord | undefined)?.z).join(', ')}`,
    );
  };
  for (const ev of ['selection', 'camera', 'change'] as const) stage.onDispose(editor.on(ev, place));

  stage.button('Select all', { onClick: () => editor.selectAll() });
  stage.button('Duplicate', { onClick: () => editor.duplicateSelection() });
  stage.button('Bring to front', { onClick: () => editor.bringToFront() });
  stage.button('Send to back', { onClick: () => editor.sendToBack() });
  stage.button('Delete', { onClick: () => editor.deleteSelection() });
  stage.button('Reset', { onClick: load });

  stage.play(async () => {
    do {
      load();
      editor.setTool('select');
      await stage.wait(700);
      stage.say("setSelection(['blue']): the lowest box");
      editor.setSelection(ids('blue'));
      await stage.wait(1100);
      stage.say('bringToFront(): it now covers the others');
      editor.bringToFront();
      await stage.wait(1500);
      stage.say('sendToBack() puts it behind again');
      editor.sendToBack();
      await stage.wait(1400);
      stage.say("setSelection(['red', 'star']): bounds span both");
      editor.setSelection(ids('red', 'star'));
      await stage.wait(1500);
      stage.say('duplicateSelection(): copies, offset 16');
      editor.duplicateSelection(40);
      await stage.wait(1500);
      stage.say('deleteSelection()');
      editor.deleteSelection();
      await stage.wait(1200);
      editor.selectAll();
      stage.say('selectAll(): bounds around everything');
      await stage.wait(1500);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
