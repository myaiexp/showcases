// A presenter talks through a board with the laser tool, trails never saved
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { createGhost, type Pt } from '../../shared/ghost.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

/** An ellipse-ish loop around a point, a little more than once round, as a hand would circle it. */
const circle = (cx: number, cy: number, rx: number, ry: number): Pt[] =>
  Array.from({ length: 36 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 35) * Math.PI * 2.25;
    return [cx + Math.cos(a) * rx * (1 + i * 0.004), cy + Math.sin(a) * ry];
  });

const underline = (x0: number, x1: number, y: number): Pt[] => [
  [x0, y],
  [x1, y + 4],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press K (or the laser button) and drag: the trail fades on its own.' });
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
  store.transact(() => sampleBoard().forEach((r) => store.put(r)), 'remote');
  editor.fitContent({ margin: 0.1, maxZoom: 2 });
  editor.setTool('laser');

  // The talk track: where to point, and what the presenter says while pointing there.
  const beats: [string, Pt[]][] = [
    ['"Here is the plan for this week…"', underline(0, 250, 48)],
    ['"we start from a rough sketch,"', circle(75, 155, 95, 65)],
    ['"review it together,"', circle(320, 155, 105, 75)],
    ['"and ship on Friday."', circle(565, 155, 95, 70)],
    ['"Remember the demo!"', circle(540, 310, 90, 80)],
  ];

  const hand = createGhost(stage, editor);
  stage.play(async () => {
    for (;;) {
      editor.setTool('laser');
      for (const [line, path] of beats) {
        stage.say(line);
        await hand.drag(path, { ms: path.length > 2 ? 1100 : 600 });
        await stage.wait(700);
      }
      hand.hide();
      // The scribbles live on the editor, not in the store: the document never changed.
      stage.say(`${store.size} records, unchanged · laser trails are interface, not document`);
      stage.info(`editor.getScribbles() → ${editor.getScribbles().length} live trails · store.undos.length = ${store.undos.length}`);
      await stage.wait(2200);
    }
  });

  return stage.dispose;
};

export default mount;
