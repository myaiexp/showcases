// Debounced save on store.listen, restored with loadSnapshot as remote
import { createQuickdraw, type Editor, type QuickdrawInstance, type Snapshot } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const KEY = 'showcases-quickdraw-doc';

/** The stored text as a snapshot, or null when it is not one. */
function parseSnapshot(raw: string): Snapshot | null {
  try {
    const snap = JSON.parse(raw) as Partial<Snapshot> | null;
    return snap?.document?.store ? (snap as Snapshot) : null;
  } catch {
    return null;
  }
}

/** Loads `snap` and fits it in view; on a malformed record, empties the board and returns false. */
function restore(editor: Editor, snap: Snapshot): boolean {
  try {
    // source 'remote' keeps the load out of the undo history
    editor.store.loadSnapshot(snap, 'remote');
    editor.fitContent();
    return true;
  } catch {
    editor.store.loadSnapshot({ document: { store: {} } }, 'remote');
    return false;
  }
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Draw, reload the page or press "Reload board": the drawing comes back from localStorage under the key ' + KEY + '.',
  });

  // A card must not write to the reader's localStorage, so it runs the same code over a Map.
  const memory = new Map<string, string>();
  // A full store throws on setItem; a blocked one throws on reading window.localStorage itself.
  const read = (): string | null => {
    try {
      return stage.preview ? (memory.get(KEY) ?? null) : window.localStorage.getItem(KEY);
    } catch {
      return null;
    }
  };
  /** Stores `text`; false when the browser refused. */
  const write = (text: string): boolean => {
    try {
      if (stage.preview) memory.set(KEY, text);
      else window.localStorage.setItem(KEY, text);
      return true;
    } catch {
      return false;
    }
  };
  /** Removes the stored copy; false when the browser refused. */
  const remove = (): boolean => {
    try {
      if (stage.preview) memory.delete(KEY);
      else window.localStorage.removeItem(KEY);
      return true;
    } catch {
      return false;
    }
  };

  const container = stage.pane();
  let board: QuickdrawInstance | undefined;
  let timer: (() => void) | null = null;
  /** The board holds changes that storage does not. */
  let unsaved = false;
  let saves = 0;
  let note = '';

  const stored = (): string => {
    const raw = read();
    if (!raw) return 'nothing';
    const snap = parseSnapshot(raw);
    return `${raw.length.toLocaleString()} bytes, ${snap ? `${Object.keys(snap.document.store).length} records` : 'unreadable'}`;
  };
  const report = () => {
    stage.info(
      `${stage.preview ? 'in-memory Map (a card never touches localStorage)' : `localStorage['${KEY}']`}\n` +
        `stored      ${stored()}\n` +
        `saves       ${saves}\nlast event  ${note || 'none'}`,
    );
    stage.say(note);
  };
  const save = () => {
    timer = null;
    if (!board) return;
    if (write(JSON.stringify(board.editor.store.getSnapshot()))) {
      unsaved = false;
      saves++;
      note = `saved ${board.editor.store.size} records`;
    } else {
      note = 'could not save: storage is full or blocked';
    }
    report();
  };

  const open = () => {
    if (board) stage.forget(board).destroy();
    board = stage.own(createQuickdraw({ container, theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }));
    const { editor } = board;
    const raw = read();
    const snap = raw ? parseSnapshot(raw) : null;
    if (snap && restore(editor, snap)) {
      note = `restored ${editor.store.size} records`;
    } else {
      editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 360 }));
      note = raw ? 'stored copy was unreadable' : 'nothing stored yet';
    }
    unsaved = false;
    // save: debounced, so a stroke's many writes become one setItem
    editor.store.listen(() => {
      unsaved = true;
      timer?.();
      timer = stage.after(400, save);
    });
    report();
  };
  /** Rebuilds the board from storage, unless that would lose changes the browser will not store. */
  const reload = () => {
    if (unsaved) {
      timer?.();
      save(); // flush the pending debounce, or retry a save that was refused
    }
    if (unsaved) {
      note = 'not reloaded: the latest changes could not be saved (storage is full or blocked), so the board stays as it is';
      report();
      return;
    }
    open();
  };
  stage.onDispose(() => {
    // leaving inside the debounce window must not lose the last stroke
    if (timer) save();
  });
  open();

  stage.button('Reload board', { onClick: reload });
  stage.button('Forget', {
    onClick: () => {
      timer?.();
      timer = null;
      const removed = remove();
      if (removed) unsaved = false; // forgotten on purpose: a reload must not save it again
      note = removed
        ? 'stored copy removed (the board still has it; the next change saves again)'
        : 'could not remove the stored copy: storage is blocked';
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
  if (!stage.preview && read()) return stage.dispose;

  stage.play(async () => {
    do {
      if (stage.preview) {
        board!.editor.clearBoard();
        remove();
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
      reload();
      await stage.wait(2400);
    } while (stage.preview);
    if (!stage.preview) board!.editor.setTool('draw');
  });

  return stage.dispose;
};

export default mount;
