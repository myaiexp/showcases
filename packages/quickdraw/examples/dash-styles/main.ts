// The four dash styles on a shape, an arrow and a pen stroke
import { createQuickdraw, DASH_IDS, type DashId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const header = (dash: DashId, col: number): ShapeRecord => ({
  id: `shape:dash-head-${dash}`,
  typeName: 'shape',
  type: 'text',
  x: col * 150 + 6,
  y: -34,
  rot: 0,
  z: col + 1,
  props: { text: dash, color: 'grey', size: 's', font: 'mono', autosize: true, scale: 1 },
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw anything: the dash select below sets the pen, and the toolbar has the same switch.' });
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

  const heads = DASH_IDS.map(header);
  const seed = () => {
    store.loadSnapshot({ document: { store: Object.fromEntries(heads.map((r) => [r.id, r])) } }, 'remote');
    editor.setCamera(cameraFor(editor, { x: 0, y: -40, w: 600, h: 380 }, 0.05));
  };
  seed();

  const pen = stage.select<DashId>('pen dash', {
    options: DASH_IDS.map((d) => ({ value: d, label: d })),
    value: 'draw',
    onChange: (d) => {
      editor.setSelection([]);
      editor.setStyle('dash', d);
    },
  });
  stage.onDispose(editor.on('styles', () => pen?.set(editor.styles.dash)));

  stage.play(async () => {
    do {
      seed();
      for (const [c, dash] of DASH_IDS.entries()) {
        const x = c * 150 + 10;
        editor.setSelection([]);
        editor.setStyle('dash', dash);
        editor.setStyle('size', 'm');
        stage.say(`setStyle('dash', '${dash}')`);
        editor.setStyle('color', 'light-blue');
        editor.setStyle('fill', 'none');
        editor.setGeoKind('rectangle');
        editor.setTool('geo');
        await hand.drag([[x, 0], [x + 120, 90]], { ms: 420 });
        editor.setSelection([]);
        editor.setStyle('color', 'orange');
        editor.setTool('arrow');
        await hand.drag([[x, 130], [x + 125, 175]], { ms: 360 });
        editor.setSelection([]);
        editor.setStyle('color', 'light-green');
        editor.setTool('draw');
        await hand.drag(wave(120, 14, 1.5).map(([px, py]) => [x + px, py + 250] as const), { ms: 520 });
      }
      editor.setSelection([]);
      hand.hide();
      stage.say(`the arrow has no 'draw' look: it falls back to solid`);
      await stage.wait(2600);
    } while (stage.preview);
    editor.setStyle('dash', 'draw');
    editor.setTool('draw');
  });

  return stage.dispose;
};

export default mount;
