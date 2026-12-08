// store.listen logs every diff: ids and source
import { createQuickdraw, type Diff, type DiffSource, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const tail = (id: string) => id.slice(-4);
const names = (o: Record<string, unknown>) => {
  const k = Object.keys(o).map(tail);
  return k.length > 2 ? `${k.slice(0, 2).join(' ')} +${k.length - 2}` : k.join(' ');
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw, move or erase: each line is one diff. A stroke is one added record, then many updates.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'dots',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  const { store } = editor;
  const hand = createGhost(stage, editor);
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 560, h: 330 }));

  // The log: one line per diff, newest last.
  const log: string[] = [];
  let n = 0;
  let muted = false;
  stage.onDispose(
    store.listen((diff: Diff, source: DiffSource) => {
      if (muted) return;
      const a = Object.keys(diff.added).length;
      const r = Object.keys(diff.removed).length;
      const u = Object.keys(diff.updated).length;
      const line = `#${String(++n).padStart(3)} ${source.padEnd(6)} +${a} -${r} ~${u}  ${names({ ...diff.added, ...diff.removed, ...diff.updated })}`;
      log.push(line);
      if (log.length > 14) log.shift();
      stage.info(`store.listen((diff, source) => ...)\n${log.join('\n')}`);
      if (stage.preview) stage.say(`${line.slice(5)}`);
    }),
  );

  stage.play(async () => {
    do {
      muted = true;
      store.loadSnapshot({ document: { store: {} } }, 'remote');
      muted = false;
      log.length = 0;
      n = 0;
      editor.setSelection([]);
      editor.setStyle('color', 'light-blue');
      editor.setStyle('fill', 'semi');
      editor.setTool('draw');
      await hand.drag(wave(300, 22, 2.5).map(([x, y]) => [x + 40, y + 50] as const), { ms: 700 });
      editor.setSelection([]);
      editor.setStyle('color', 'orange');
      editor.setGeoKind('rectangle');
      editor.setTool('geo');
      await hand.drag([[70, 140], [200, 240]], { ms: 450 });
      await stage.wait(500);
      // The select tool is active and the new box is selected: dragging it is an update to x and y.
      await hand.drag([[135, 190], [360, 200]], { ms: 600 });
      await stage.wait(500);
      // A peer's change arrives with source 'remote'.
      const note: ShapeRecord = {
        id: 'shape:peer-note',
        typeName: 'shape',
        type: 'note',
        x: 380,
        y: 40,
        rot: 0.05,
        z: store.maxZ() + 1,
        props: { text: 'from a peer', color: 'yellow', size: 'm', font: 'draw', scale: 0.7 },
      };
      store.put(note, 'remote');
      await stage.wait(900);
      editor.setTool('eraser');
      await hand.drag([[60, 40], [200, 90], [340, 40]], { ms: 600 });
      hand.hide();
      await stage.wait(500);
      store.undo();
      await stage.wait(1800);
      editor.setTool('select');
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
