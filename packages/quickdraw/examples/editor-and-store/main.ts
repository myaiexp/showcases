// The 60-second tour: editor tool, theme and camera, store snapshot and listen
import { TOOLS, createQuickdraw, type ToolId } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, spiral } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a tool, draw, and watch the store count every change.' });
  const board = stage.own(
    createQuickdraw({ container: stage.pane(), theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }),
  );
  const { editor } = board;
  const { store } = editor; // the two objects everything revolves around
  const hand = createGhost(stage, editor);

  let changes = 0;
  let last = 'none yet';
  const report = () => {
    const records = Object.keys(store.getSnapshot().document.store).length;
    stage.say(`tool ${editor.tool} · ${editor.theme.id} · ${records} records · listener fired ${changes}×`);
    stage.info(
      [
        `editor.tool        ${editor.tool}`,
        `editor.theme.id    ${editor.theme.id}`,
        `editor.camera      x ${editor.camera.x.toFixed(0)}  y ${editor.camera.y.toFixed(0)}  z ${editor.camera.z.toFixed(2)}`,
        `store.getSnapshot()  ${records} records`,
        `store.listen()       fired ${changes}×, last diff: ${last}`,
      ].join('\n'),
    );
  };

  // store.listen hands over every diff with its source.
  stage.onDispose(
    store.listen((diff, source) => {
      changes++;
      const n = (o: object) => Object.keys(o).length;
      last = `+${n(diff.added)} -${n(diff.removed)} ~${n(diff.updated)} (${source})`;
      report();
    }),
  );
  for (const ev of ['tool', 'theme', 'camera'] as const) stage.onDispose(editor.on(ev, report));

  const tool = stage.select<ToolId>('Tool', {
    options: TOOLS.map((t) => ({ value: t, label: t })),
    value: editor.tool,
    onChange: (t) => editor.setTool(t),
  });
  stage.onDispose(editor.on('tool', () => tool?.set(editor.tool)));
  stage.button('Fit content', { onClick: () => editor.fitContent({ animate: 220 }) });
  stage.button('Toggle theme', { onClick: () => editor.setTheme(editor.theme.id === 'dark' ? 'light' : 'dark') });
  stage.button('Undo', { onClick: () => store.undo() });

  stage.play(async () => {
    do {
      editor.clearBoard();
      changes = 0;
      editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 360 }));
      editor.setTool('draw');
      await hand.drag(loops(300, 40).map(([x, y]) => [x + 40, y + 90] as const), { ms: 1100 });
      editor.setTool('highlight');
      await hand.drag([[40, 150], [340, 150]], { ms: 500 });
      editor.setGeoKind('ellipse');
      editor.setTool('geo');
      await hand.drag([[400, 40], [600, 200]], { ms: 600 });
      editor.setTool('draw');
      await hand.drag(spiral(70, 2.5).map(([x, y]) => [x + 150, y + 270] as const), { ms: 1000 });
      hand.hide();
      editor.setTheme('light');
      await stage.wait(1100);
      editor.setTheme('dark');
      editor.fitContent({ animate: 400 });
      await stage.wait(1800);
    } while (stage.preview);
    editor.setTool('draw');
  });

  report();
  return stage.dispose;
};

export default mount;
