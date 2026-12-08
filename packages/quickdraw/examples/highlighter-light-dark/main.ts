// The highlighter multiplies on light paper, glows on dark
import { createQuickdraw, pageBounds, Store, type ColorId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const LINES = ['Highlighter on paper', 'multiplies into the page', 'and glows on a dark board'];
const BANDS: ColorId[] = ['yellow', 'light-green', 'light-blue'];

const text = (s: string, i: number): ShapeRecord => ({
  id: `shape:hl-text-${i}`,
  typeName: 'shape',
  type: 'text',
  x: 20,
  y: 10 + i * 66,
  rot: 0,
  z: i + 1,
  props: { text: s, color: 'black', size: 'l', font: 'draw', autosize: true, scale: 1 },
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    direction: 'column',
    hint: 'Highlight a line on the light board (pick the highlighter in the toolbar). The dark board is a read-only mirror of the same store.',
  });
  const store = new Store();
  const paper = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'light: multiply' }),
      store,
      theme: 'light',
      grid: 'none',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const night = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'dark: glow' }),
      store,
      theme: 'dark',
      grid: 'none',
      readonly: true,
      watermark: false,
    }),
  );
  const { editor } = paper;
  const lines = LINES.map(text);
  const reset = () => store.loadSnapshot({ document: { store: Object.fromEntries(lines.map((r) => [r.id, r])) } }, 'remote');
  reset();
  const view = { x: 0, y: 0, w: 460, h: 200 };
  for (const b of [paper, night]) b.editor.setCamera(cameraFor(b.editor, view, 0.03));
  const hand = createGhost(stage, editor);

  const sync = () => stage.info(`highlight records: ${store.shapes().filter((s) => s.type === 'highlight').length}   (one store, two themes)`);
  stage.onDispose(store.listen(sync));
  sync();

  stage.play(async () => {
    do {
      reset();
      for (const [i, color] of BANDS.entries()) {
        // Sweep along the middle of the text line, using the line's own page bounds.
        const b = pageBounds(store.get(`shape:hl-text-${i}`) as ShapeRecord);
        const y = b.y + b.h * 0.55;
        editor.setSelection([]);
        editor.setStyle('color', color);
        editor.setStyle('size', 'xl');
        editor.setTool('highlight');
        stage.say(`highlighter, ${color}`);
        await hand.drag([[b.x - 6, y + 3], [b.x + b.w * 0.5, y - 3], [b.x + b.w + 6, y + 2]], { ms: 900 });
        await stage.wait(250);
      }
      hand.hide();
      editor.setTool('select');
      stage.say('same records, two looks');
      await stage.wait(2600);
    } while (stage.preview);
    editor.setTool('highlight');
  });

  return stage.dispose;
};

export default mount;
