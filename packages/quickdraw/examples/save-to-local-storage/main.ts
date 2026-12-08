// Debounced save on store.listen, restored with loadSnapshot as remote
import { createQuickdraw, type Editor, type QuickdrawInstance } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const KEY = 'showcases-quickdraw-doc';

interface Storage {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Draw, reload the page or press "Reload board": the drawing comes back from localStorage under the key ' + KEY + '.',
  });

  // A card must not write to the reader's localStorage, so it runs the same code over a Map.
  const memory = new Map<string, string>();
  const storage: Storage = stage.preview
    ? { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => void memory.set(k, v), removeItem: (k) => void memory.delete(k) }
    : window.localStorage;
  const safely = <T,>(fn: () => T, fallback: T): T => {
    try {
      return fn();
    } catch {
      return fallback; // storage can be blocked or full
    }
  };

  const container = stage.pane();
  let board: QuickdrawInstance | undefined;
  let timer: (() => void) | null = null;
  let saves = 0;
  let note = '';

  const report = () => {
    const raw = safely(() => storage.getItem(KEY), null);
    stage.info(
      `${stage.preview ? 'in-memory Map (a card never touches localStorage)' : `localStorage['${KEY}']`}\n` +
        `stored      ${raw ? `${raw.length.toLocaleString()} bytes, ${Object.keys(JSON.parse(raw).document.store).length} records` : 'nothing'}\n` +
        `saves       ${saves}\nlast event  ${note || 'none'}`,
    );
    stage.say(note);
  };
  const save = () => {
    timer = null;
    if (!board) return;
    safely(() => storage.setItem(KEY, JSON.stringify(board!.editor.store.getSnapshot())), undefined);
    saves++;
    note = `saved ${board.editor.store.size} records`;
    report();
  };

  const open = () => {
    if (board) stage.forget(board).destroy();
    board = stage.own(createQuickdraw({ container, theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }));
    const { editor } = board;
    // restore: source 'remote' keeps the load out of the undo history
    const raw = safely(() => storage.getItem(KEY), null);
    if (raw) {
      try {
        editor.store.loadSnapshot(JSON.parse(raw), 'remote');
        editor.fitContent();
        note = `restored ${editor.store.size} records`;
      } catch {
        note = 'stored copy was unreadable';
      }
    } else {
      editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 360 }));
      note = 'nothing stored yet';
    }
    // save: debounced, so a stroke's many writes become one setItem
    editor.store.listen(() => {
      timer?.();
      timer = stage.after(400, save);
    });
    report();
  };
  stage.onDispose(() => {
    // leaving inside the debounce window must not lose the last stroke
    if (timer) save();
  });
  open();

  stage.button('Reload board', {
    onClick: () => {
      if (timer) {
        timer();
        save(); // flush the pending debounce first
      }
      open();
    },
  });
  stage.button('Forget', {
    onClick: () => {
      timer?.();
      timer = null;
      safely(() => storage.removeItem(KEY), undefined);
      note = 'stored copy removed (the board still has it; the next change saves again)';
      report();
    },
  });

  // A pointer proxy so the ghost follows whichever editor is live after a reload.
  const live = new Proxy({} as Editor, {
    get(_t, key) {
      const value: unknown = Reflect.get(board!.editor, key);
      return typeof value === 'function' ? value.bind(board!.editor) : value;
    },
  });
  const hand = createGhost(stage, live);

  // A reader who already has a saved board keeps it: the scripted take only runs on an empty slot.
  if (!stage.preview && safely(() => storage.getItem(KEY), null)) return stage.dispose;

  stage.play(async () => {
    do {
      if (stage.preview) {
        board!.editor.clearBoard();
        safely(() => storage.removeItem(KEY), undefined);
        await stage.wait(100);
      }
      board!.editor.setCamera(cameraFor(board!.editor, { x: 0, y: 0, w: 640, h: 360 }));
      board!.editor.setTool('draw');
      await hand.drag(wave(420, 30, 2.5).map(([x, y]) => [x + 100, y + 90] as const), { ms: 1000 });
      await hand.drag(loops(400, 40).map(([x, y]) => [x + 100, y + 240] as const), { ms: 1100 });
      hand.hide();
      await stage.wait(900); // the debounce fires
      stage.say('reload: destroy the board, build a new one, restore');
      await stage.wait(900);
      open();
      await stage.wait(2400);
    } while (stage.preview);
    if (!stage.preview) board!.editor.setTool('draw');
  });

  return stage.dispose;
};

export default mount;
