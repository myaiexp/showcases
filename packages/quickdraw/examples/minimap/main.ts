// A read-only overview board on the same Store, with the viewport frame
import { createQuickdraw, Store, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pan and zoom the board, or click the minimap to jump.' });
  const store = new Store();

  const mainEl = stage.pane();
  const main = stage.own(
    createQuickdraw({ container: mainEl, store, theme: 'dark', grid: 'lines', hideUi: stage.preview, watermark: false }),
  );

  // The minimap is a second board over the same store: read-only, no toolbar, its own camera.
  const mapEl = document.createElement('div');
  mapEl.className = 'map';
  mainEl.parentElement!.append(mapEl);
  const map = stage.own(createQuickdraw({ container: mapEl, store, theme: 'dark', grid: 'none', readonly: true, watermark: false }));
  const frame = document.createElement('div');
  frame.className = 'frame';
  mapEl.append(frame);

  // Four copies of the sample sketch spread over a wide page: more board than one view holds.
  const spots = [
    [0, 0],
    [900, -250],
    [300, 650],
    [1250, 500],
  ] as const;
  store.transact(() => {
    for (const [dx, dy] of spots) {
      for (const r of sampleBoard()) store.put({ ...r, x: r.x + dx, y: r.y + dy } satisfies ShapeRecord);
    }
  }, 'remote');
  map.editor.fitContent({ margin: 0.06 });
  main.editor.setCamera({ x: 40, y: 60, z: stage.preview ? 0.45 : 0.9 });

  // The viewport rectangle: main board's visible page bounds, mapped into minimap screen space.
  const drawFrame = () => {
    const b = main.editor.viewportPageBounds();
    const a = map.editor.pageToScreen(b.x, b.y);
    const c = map.editor.pageToScreen(b.x + b.w, b.y + b.h);
    frame.style.transform = `translate(${a.x}px, ${a.y}px)`;
    frame.style.width = `${c.x - a.x}px`;
    frame.style.height = `${c.y - a.y}px`;
  };
  stage.onDispose(main.editor.on('camera', drawFrame));
  stage.onDispose(map.editor.on('camera', drawFrame));
  drawFrame();

  // A click on the minimap centres the main board on that page point.
  mapEl.addEventListener(
    'pointerdown',
    (e) => {
      const r = mapEl.getBoundingClientRect();
      const p = map.editor.screenToPage(e.clientX - r.left, e.clientY - r.top);
      const { w, h } = main.editor.viewSize();
      const z = main.editor.camera.z;
      main.editor.setCamera({ z, x: w / 2 / z - p.x, y: h / 2 / z - p.y }, { animate: 260 });
      auto = false;
    },
    { signal: stage.signal },
  );
  let auto = true;
  mainEl.addEventListener('pointerdown', () => (auto = false), { signal: stage.signal });
  mainEl.addEventListener('wheel', () => (auto = false), { signal: stage.signal });

  // The card's tour: the hand tool drags the main board around; the frame follows on the map.
  const hand = createGhost(stage, main.editor);
  stage.play(async () => {
    main.editor.setTool('hand');
    const legs: [number, number][] = [
      [-700, 150],
      [200, -550],
      [600, 250],
      [-100, 150],
    ];
    while (auto) {
      for (const [dx, dy] of legs) {
        if (!auto) break;
        const c = main.editor.viewportPageBounds();
        const sx = c.x + c.w / 2;
        const sy = c.y + c.h / 2;
        // Dragging with the hand tool moves the page under the pointer: drag left to look right.
        const z = main.editor.camera.z;
        stage.say('hand tool pans the board · the frame tracks it on the minimap');
        await hand.drag(
          [
            [sx, sy],
            [sx + (dx * 0.5) / z, sy + (dy * 0.5) / z],
          ],
          { ms: 1100 },
        );
        hand.hide();
        await stage.wait(500);
      }
    }
    hand.hide();
    main.editor.setTool('draw');
  });

  return stage.dispose;
};

export default mount;
