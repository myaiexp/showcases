// editor.on for tool, theme, grid, selection, camera, history, styles
import { createQuickdraw, type EditorEvent } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { sampleBoard, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Use the toolbar, the menu, the wheel or the keys: every change lands in the log.' });
  const board = stage.own(
    createQuickdraw({ container: stage.pane(), theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }),
  );
  const { editor } = board;
  const hand = createGhost(stage, editor);

  // The log: newest line last, repeated events folded into "camera ×12".
  const lines: { name: string; text: string; count: number }[] = [];
  let overlay: HTMLPreElement | null = null;
  if (stage.preview) {
    overlay = document.createElement('pre');
    overlay.style.cssText = `position:absolute;left:6px;top:5px;z-index:40;margin:0;pointer-events:none;
      font:10px/1.35 ui-monospace,monospace;color:#f4f1e8;text-shadow:0 0 3px #000,0 0 3px #000`;
    stage.root.append(overlay);
  }
  const draw = () => {
    const text = lines.map((l) => `${l.name.padEnd(9)} ${l.text}${l.count > 1 ? ` ×${l.count}` : ''}`).join('\n');
    if (overlay) overlay.textContent = text;
    else stage.info(text);
  };
  const log = (name: EditorEvent, text: string) => {
    const last = lines[lines.length - 1];
    if (last && last.name === name && (last.text === text || name === 'camera')) {
      last.text = text;
      last.count++;
    } else lines.push({ name, text, count: 1 });
    if (lines.length > (stage.preview ? 5 : 14)) lines.shift();
    draw();
  };

  // One handler per event. editor.on returns its unsubscribe.
  const watch: [EditorEvent, () => string][] = [
    ['tool', () => `${editor.tool}${editor.tool === 'geo' ? ` (${editor.geoKind})` : ''}`],
    ['theme', () => editor.theme.id],
    ['grid', () => editor.grid],
    ['selection', () => `${editor.selection.size} selected`],
    ['camera', () => `z ${editor.camera.z.toFixed(2)}`],
    ['history', () => `undos ${editor.store.undos.length}, redos ${editor.store.redos.length}`],
    ['styles', () => JSON.stringify(editor.currentStyles()).replace(/"/g, '')],
  ];
  for (const [ev, describe] of watch) stage.onDispose(editor.on(ev, () => log(ev, describe())));

  for (const rec of sampleBoard()) editor.store.put(rec, 'remote');
  const home = { x: 0, y: 0, w: 640, h: 380 };
  editor.setCamera(cameraFor(editor, home));
  lines.length = 0;
  draw();

  stage.play(async () => {
    do {
      stage.say('the ghost works the editor; the editor reports');
      editor.setTool('select');
      await hand.tap(75, 155); // selects the first box
      await hand.tap(320, 155);
      editor.setStyle('color', 'red'); // restyles the selection
      editor.setTool('draw');
      editor.setStyle('color', 'orange'); // now it sets the pen
      await hand.drag(wave(280, 14, 3).map(([x, y]) => [x + 30, y + 350] as const), { ms: 900 });
      editor.setGrid('lines');
      await stage.wait(500);
      editor.setTheme('light');
      await stage.wait(500);
      editor.zoomAt(180, 100, 1.5, { animate: 300 });
      await stage.wait(600);
      editor.setCamera(cameraFor(editor, home), { animate: 300 });
      editor.store.undo();
      await stage.wait(900);
      editor.setGrid('dots');
      editor.setTheme('dark');
      hand.hide();
      await stage.wait(1800);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
