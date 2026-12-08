// Undo and redo buttons of our own on store.listenHistory
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, spiral, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw a few strokes: the buttons light up as history grows. Undo and redo are the buttons below the board.' });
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
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 560, h: 330 }));
  editor.setTool('draw');
  const hand = createGhost(stage, editor);

  const bar = document.createElement('div');
  bar.className = 'hb';
  const make = (text: string, title: string, run: () => void) => {
    const b = document.createElement('button');
    b.textContent = text;
    b.title = title;
    b.addEventListener('click', run, { signal: stage.signal });
    bar.append(b);
    return b;
  };
  const undo = make('↶', 'store.undo()', () => store.undo());
  const redo = make('↷', 'store.redo()', () => store.redo());
  stage.root.append(bar);

  // listenHistory fires when canUndo or canRedo may have changed, including at the end of a stroke.
  const sync = () => {
    undo.disabled = !store.canUndo;
    redo.disabled = !store.canRedo;
    undo.textContent = `↶ ${store.undos.length}`;
    redo.textContent = `↷ ${store.redos.length}`;
    stage.info(`canUndo = ${store.canUndo}   canRedo = ${store.canRedo}\nundos.length = ${store.undos.length}   redos.length = ${store.redos.length}`);
  };
  stage.onDispose(store.listenHistory(sync));
  sync();

  const press = async (b: HTMLButtonElement) => {
    b.classList.add('press');
    await stage.wait(200);
    b.classList.remove('press');
    b.click();
    await stage.wait(550);
  };

  stage.play(async () => {
    do {
      // loadSnapshot is a document swap: it empties the board and the history, so the counters begin at 0.
      store.loadSnapshot({ document: { store: {} } }, 'remote');
      const colors = ['light-blue', 'light-green', 'orange', 'light-violet'] as const;
      const paths = [
        wave(220, 20, 2).map(([x, y]) => [x + 40, y + 70] as const),
        spiral(60, 2.5).map(([x, y]) => [x + 400, y + 90] as const),
        loops(300, 34).map(([x, y]) => [x + 60, y + 220] as const),
      ];
      for (const [i, path] of paths.entries()) {
        editor.setSelection([]);
        editor.setStyle('color', colors[i]!);
        editor.setTool('draw');
        stage.say(`stroke ${i + 1}: canUndo is true`);
        await hand.drag(path, { ms: 850 });
        await stage.wait(250);
      }
      hand.hide();
      stage.say('click undo: the last stroke goes');
      await press(undo);
      await press(undo);
      stage.say('canRedo is true now');
      await stage.wait(700);
      await press(redo);
      stage.say('redo brings it back');
      await stage.wait(1400);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
