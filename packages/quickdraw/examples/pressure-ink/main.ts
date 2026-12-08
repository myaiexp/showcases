// Freehand ink written live: stylus pressure, mouse speed, even dashes
import { createQuickdraw, type ColorId, type DashId, type ShapeRecord, type SizeId } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { loops, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

interface Line {
  name: string;
  color: ColorId;
  size: SizeId;
  dash: DashId;
  /** A pen stroke carries real pressure; a mouse stroke reports 0.5 and gets width from speed. */
  isPen: boolean;
  path: [number, number][];
  pressure: (t: number) => number;
  /** Per-point spacing multiplier: wider spacing reads as a faster hand. */
  speed?: (t: number) => number;
}

const LINES: Line[] = [
  { name: 'pen · pressure swells', color: 'violet', size: 'xl', dash: 'draw', isPen: true, path: wave(520, 18, 2.5, 90), pressure: (t) => 0.15 + 0.85 * Math.abs(Math.sin(t * Math.PI * 2.5)) },
  { name: 'pen · light to heavy', color: 'blue', size: 'l', dash: 'draw', isPen: true, path: loops(520, 34, 7, 160), pressure: (t) => 0.1 + 0.9 * t },
  { name: 'mouse · width from speed', color: 'orange', size: 'l', dash: 'draw', isPen: false, path: wave(520, 14, 3, 120), pressure: () => 0.5, speed: (t) => 0.3 + 2.4 * Math.sin(t * Math.PI) ** 2 },
  { name: "dash 'dashed' · even width", color: 'green', size: 'm', dash: 'dashed', isPen: false, path: loops(520, 30, 6, 140), pressure: () => 0.5 },
];

/** Re-spaces a path along x so its point density follows `speed` (only the mouse line uses it). */
function paced(line: Line): [number, number][] {
  if (!line.speed) return line.path;
  const n = line.path.length - 1;
  let acc = 0;
  const xs = line.path.map((_, i) => (acc += i ? line.speed!(i / n) : 0));
  return line.path.map(([, y], i) => [(xs[i]! / acc) * 520, y]);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 500, hint: 'Grab the pen: a stylus draws with its pressure, a mouse with its speed.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'ruled',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  const { store } = editor;
  editor.setCamera(cameraFor(editor, { x: -20, y: -50, w: 580, h: 440 }));

  // A 'draw' record's pts are [x, y, pressure] triplets. While `done` is false the engine rebuilds
  // the outline every frame, the way a stroke grows under the pen; done: true caches it.
  const write = async (line: Line, row: number) => {
    const id = `shape:ink-${row}`;
    const path = paced(line);
    const pts: number[] = [path[0]![0], path[0]![1], line.pressure(0)];
    store.put(
      {
        id,
        typeName: 'shape',
        type: 'draw',
        x: 0,
        y: row * 100,
        rot: 0,
        z: row + 1,
        props: { pts: pts.slice(), color: line.color, size: line.size, dash: line.dash, done: false, ...(line.isPen ? { isPen: true } : {}) },
      } satisfies ShapeRecord,
      'remote',
    );
    stage.say(line.name);
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i]!;
      pts.push(x, y, line.pressure(i / (path.length - 1)));
      if (i % 2 === 1 || i === path.length - 1) {
        store.update(id, { props: { pts: pts.slice() } }, 'remote');
        await stage.wait(16);
      }
    }
    store.update(id, { props: { done: true } }, 'remote');
  };

  stage.play(async () => {
    for (;;) {
      store.remove(store.ids().filter((id) => id.startsWith('shape:ink-')), 'remote');
      for (const [row, line] of LINES.entries()) await write(line, row);
      stage.say('four strokes, one record type: pts + size + dash');
      await stage.wait(2400);
    }
  });

  return stage.dispose;
};

export default mount;
