// new Editor({ container }): no toolbar, no corner mark
import { Editor, type ThemeId, type ToolId } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Shortcut keys still work (click the board, press D, G, R...). There is just no chrome.' });
  const container = stage.pane();
  // The engine class itself: no createQuickdraw, so no buildUI toolbar and no buildWatermark mark.
  const editor = stage.own(new Editor({ container, theme: 'dark', grid: 'dots' }));
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 560, h: 330 }));
  const hand = createGhost(stage, editor);

  const report = () => {
    const attr = container.dataset.qdTheme;
    stage.info(
      `editor.theme.id            '${editor.theme.id}'   (paper ${editor.theme.background})\n` +
        `container.dataset.qdTheme  ${attr === undefined ? 'undefined  (new Editor does not set it; createQuickdraw does)' : `'${attr}'`}\n` +
        `container background       ${getComputedStyle(container).backgroundColor}   (the .qd-root CSS default until the attribute says dark)`,
    );
  };
  stage.onDispose(editor.on('theme', report));
  report();

  stage.select<ToolId>('tool', {
    options: (['select', 'draw', 'highlight', 'eraser', 'arrow', 'geo', 'laser'] as const).map((t) => ({ value: t, label: t })),
    value: 'draw',
    onChange: (t) => editor.setTool(t),
  });
  stage.onDispose(editor.on('tool', () => stage.info(`editor.tool = '${editor.tool}'`)));
  stage.select<ThemeId>('theme', {
    options: [{ value: 'dark', label: 'dark' }, { value: 'light', label: 'light' }],
    value: 'dark',
    onChange: (t) => editor.setTheme(t),
  });
  editor.setTool('draw');

  stage.play(async () => {
    do {
      editor.clearBoard();
      editor.setSelection([]);
      editor.setStyle('color', 'light-blue');
      editor.setTool('draw');
      stage.say('new Editor({ container }): no toolbar');
      await hand.drag(wave(320, 22, 2).map(([x, y]) => [x + 40, y + 70] as const), { ms: 1000 });
      editor.setSelection([]);
      editor.setStyle('color', 'orange');
      editor.setStyle('fill', 'semi');
      editor.setGeoKind('hexagon');
      editor.setTool('geo');
      await hand.drag([[400, 40], [520, 140]], { ms: 500 });
      editor.setSelection([]);
      editor.setStyle('color', 'light-green');
      editor.setTool('draw');
      stage.say('and no corner mark');
      await hand.drag(loops(330, 34, 4).map(([x, y]) => [x + 60, y + 235] as const), { ms: 1300 });
      hand.hide();
      editor.setTool('select');
      await stage.wait(2200);
    } while (stage.preview);
    editor.setTool('draw');
  });

  return stage.dispose;
};

export default mount;
